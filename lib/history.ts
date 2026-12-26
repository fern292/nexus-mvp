export const DAY_MS = 24 * 60 * 60 * 1000;

/** How many days each range of the value chart covers. */
export const RANGES = { "1D": 1, "1W": 7, "1M": 30, "1Y": 365 } as const;
export type Range = keyof typeof RANGES;
const ORDER = Object.keys(RANGES) as Range[];

export const isRange = (value: unknown): value is Range => ORDER.includes(value as Range);

/**
 * The ranges worth offering: each needs more history than the one before it shows. With three days
 * recorded, a week says something that a day doesn't, but a month would be the same picture.
 */
export function offeredRanges(first: Date | null, now = Date.now()): Range[] {
  if (!first) return ["1D"];
  const days = (now - first.getTime()) / DAY_MS;
  return ORDER.filter((_, i) => i === 0 || days > RANGES[ORDER[i - 1]]);
}

/** One point per stretch of time, the last in it, so a year is a line and not 8,760 points. */
export function thinOut<T extends { createdAt: Date }>(points: T[], range: Range): T[] {
  const stretch = { "1D": 0, "1W": 0, "1M": DAY_MS / 4, "1Y": DAY_MS }[range];
  if (!stretch) return points;
  return points.filter((point, i) => {
    const next = points[i + 1];
    const at = (p: T) => Math.floor(p.createdAt.getTime() / stretch);
    return !next || at(next) !== at(point);
  });
}
