import { DAY_MS, isRange, offeredRanges, RANGES, thinOut, type Range } from "@/lib/history";
import { prisma } from "@/lib/prisma";

export interface ValueHistory {
  range: Range;
  ranges: Range[];
  /** When recording started, if that is after the start of this range. */
  recordedSince: Date | null;
  points: Array<{ at: Date; totalUsd: number }>;
}

/** Points that were recorded, from a moment on or only the first one, the earliest first. */
type Read = (
  since: Date | undefined,
  take?: number
) => Promise<Array<{ createdAt: Date; totalUsd: number | string }>>;

/**
 * What was recorded, and which ranges have enough of it. Without a range, or with one that has
 * too little behind it, the longest one that has.
 */
export async function readValueHistory(read: Read, asked: unknown): Promise<ValueHistory> {
  const [first] = await read(undefined, 1);
  const ranges = offeredRanges(first?.createdAt ?? null);
  const fallback = ranges.includes("1M") ? "1M" : ranges[ranges.length - 1];
  const range = isRange(asked) && ranges.includes(asked) ? asked : fallback;

  // An hour of slack, so that yesterday's point at this time is still the start of "1D".
  const since = new Date(Date.now() - RANGES[range] * DAY_MS - 60 * 60 * 1000);
  const points = await read(since);
  return {
    range,
    ranges,
    recordedSince: first && first.createdAt > since ? first.createdAt : null,
    points: thinOut(points, range).map((p) => ({ at: p.createdAt, totalUsd: Number(p.totalUsd) })),
  };
}

/** The longest that a point an hour is of use. Longer charts show one a day. */
const HOURLY_DAYS = 32;

/** Keep one point a day of each wallet, the last one, once they are old. */
export const thinOutWalletValues = () => prisma.$executeRaw`
  DELETE FROM "WalletValue" old
  WHERE old."createdAt" < ${new Date(Date.now() - HOURLY_DAYS * DAY_MS)}
    AND EXISTS (
      SELECT 1 FROM "WalletValue" later
      WHERE later."walletId" = old."walletId"
        AND later."createdAt" > old."createdAt"
        AND later."createdAt" < date_trunc('day', old."createdAt") + interval '1 day'
    )`;
