import type { NamedCoin } from "@/lib/coin-names";

/** A coin with the share it has and the share someone wants it to have, both in percent. */
export interface MixCoin {
  coin: NamedCoin;
  valueUsd: number;
  share: number;
  /** Null when nothing was said about it. */
  target: number | null;
}

export interface Mix {
  totalUsd: number;
  /** The most valuable first. */
  coins: MixCoin[];
}

/** Further off than this many points is worth a look. Less happens every day. */
export const DRIFT_POINTS = 5;

/** What to buy (above zero) or sell (below) to have the wanted share, with the total unchanged. */
export const toTarget = (coin: { valueUsd: number }, target: number, totalUsd: number) =>
  (totalUsd * target) / 100 - coin.valueUsd;

export const hasDrifted = (share: number, target: number) =>
  Math.abs(share - target) >= DRIFT_POINTS;

/** Whole numbers that still add up to the same. The largest rests round up. */
export function roundShares(shares: number[]): number[] {
  const floors = shares.map(Math.floor);
  const sum = shares.reduce((a, b) => a + b, 0);
  let rest = Math.round(sum) - floors.reduce((a, b) => a + b, 0);
  const order = shares
    .map((s, i) => i)
    .sort((a, b) => shares[b] - floors[b] - (shares[a] - floors[a]));
  for (const i of order) {
    if (rest-- <= 0) break;
    floors[i]++;
  }
  return floors;
}

/** Typed percents. Empty is no wish, and null is something that isn't a percent. */
export function readPercent(text: string): number | undefined | null {
  const clean = text.trim().replace(/\s*%$/, "").replace(",", ".");
  if (clean === "") return undefined;
  const percent = /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : NaN;
  return percent <= 100 ? percent : null;
}
