/** What someone wants all their coins together to be worth. */
export interface Goal {
  usd: number;
  /** The day to get there, like 2027-12-31, when there is one. */
  by: string | null;
}

const MONTH_MS = (365.25 / 12) * 24 * 60 * 60 * 1000;

export interface Progress {
  /** Rounded down, so that it only says 100 once it is there. */
  percent: number;
  missingUsd: number;
  /** What to add in a month if prices stay as they are. Null without a day, or when it passed. */
  monthlyUsd: number | null;
  isLate: boolean;
}

/** How far along a goal is. */
export function progressOf({ usd, by }: Goal, totalUsd: number, now = Date.now()): Progress {
  const missingUsd = Math.max(0, usd - totalUsd);
  const left = by === null ? null : Date.parse(`${by}T23:59:59Z`) - now;
  const isLate = left !== null && left < 0 && missingUsd > 0;
  return {
    percent: Math.min(100, Math.max(0, Math.floor((totalUsd / usd) * 100))),
    missingUsd,
    // In the last month, all of it is still to be added.
    monthlyUsd:
      left === null || isLate || missingUsd === 0
        ? null
        : missingUsd / Math.max(1, left / MONTH_MS),
    isLate,
  };
}
