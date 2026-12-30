import type { NamedCoin } from "@/lib/coin-names";

/** Where someone sees whether they bought at a good time. */
export const TIMING = "/portfolio/timing";

export interface TimedBuy {
  id: string;
  coin: NamedCoin;
  /** A day, as 2026-03-14. */
  day: string;
  /** What one coin cost, in dollars, and the lowest and highest it was that year. */
  price: number;
  low: number;
  high: number;
  paidUsd: number;
}

export interface TimingAnswer {
  /** The latest first. */
  buys: TimedBuy[];
  /** Purchases about which nothing can be said, as past prices of the coin aren't known. */
  leftOut: number;
}

/** A coin that moved less than this in a year, as stablecoins do, has no good or bad time. */
const MIN_SPREAD = 1.1;
/** With fewer days than this, the highest and lowest price of a year say little. */
const MIN_DAYS = 30;

/** Every day of a year up to today, the way prices are asked for. */
export function daysOf(year: string, today: string): string[] {
  const days: string[] = [];
  for (let at = Date.parse(`${year}-01-01`); ; at += 86_400_000) {
    const day = new Date(at).toISOString().slice(0, 10);
    if (!day.startsWith(year) || day > today) return days;
    days.push(day);
  }
}

/** The lowest and highest price of a year. "still" for a coin that hardly moved. */
export function rangeOf(prices: number[]): { low: number; high: number } | "still" | null {
  if (prices.length < MIN_DAYS) return null;
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  return high / low < MIN_SPREAD ? "still" : { low, high };
}

/**
 * Where a price is between the lowest (0) and highest (100) of its year. Someone can pay a little
 * more or less than either, because of fees and as only one price a day is known.
 */
export const placeOf = ({ price, low, high }: Pick<TimedBuy, "price" | "low" | "high">) =>
  Math.min(100, Math.max(0, ((price - low) / (high - low)) * 100));

export type Third = "low" | "middle" | "high";

export const thirdOf = (place: number): Third =>
  place <= 100 / 3 ? "low" : place < 200 / 3 ? "middle" : "high";

/** The place of all purchases together. One of $1,000 counts ten times as much as one of $100. */
export function averagePlace(buys: TimedBuy[]): number | null {
  const paid = buys.reduce((sum, b) => sum + b.paidUsd, 0);
  return paid > 0 ? buys.reduce((sum, b) => sum + placeOf(b) * b.paidUsd, 0) / paid : null;
}
