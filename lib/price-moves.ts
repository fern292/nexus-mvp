import { DAY_MS } from "@/lib/history";

/** With fewer days in common than this, two coins moving alike says little. */
export const MIN_MOVES = 45;

/** The days before today, the oldest first, written as 2026-03-14. */
export function daysBefore(count: number, now = Date.now()): string[] {
  const today = Math.floor(now / DAY_MS);
  return Array.from({ length: count }, (_, i) =>
    new Date((today - count + i) * DAY_MS).toISOString().slice(0, 10)
  );
}

/** How far a price moved to each day from the one before: 0.1 is up 10%. Null without both. */
export const dailyMoves = (days: string[], prices: Map<string, number>): Array<number | null> =>
  days.slice(1).map((day, i) => {
    const [before, after] = [prices.get(days[i]), prices.get(day)];
    return before && after ? after / before - 1 : null;
  });

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/**
 * How alike two coins move, from day to day: 1 is always together, 0 is nothing to do with each
 * other, and -1 is always the other way. Null when there are too few days to say.
 */
export function alike(a: Array<number | null>, b: Array<number | null>): number | null {
  const both = a.flatMap((x, i) => {
    const y = b[i];
    return x === null || y === null || y === undefined ? [] : [[x, y]];
  });
  if (both.length < MIN_MOVES) return null;
  const [meanA, meanB] = [mean(both.map(([x]) => x)), mean(both.map(([, y]) => y))];
  let [together, spreadA, spreadB] = [0, 0, 0];
  for (const [x, y] of both) {
    together += (x - meanA) * (y - meanB);
    spreadA += (x - meanA) ** 2;
    spreadB += (y - meanB) ** 2;
  }
  return spreadA > 0 && spreadB > 0 ? together / Math.sqrt(spreadA * spreadB) : null;
}
