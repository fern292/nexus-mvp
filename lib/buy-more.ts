import type { HeldCoin } from "@/lib/sell-plan";

export const BUY_MORE = "/portfolio/buy-more";

/** A coin someone has, and what those cost whose price is known. */
export interface HeldCost extends HeldCoin {
  /** How many of them have a purchase behind them. */
  known: number;
  costUsd: number;
  /** Null when nobody knows what any of them cost. */
  averageUsd: number | null;
}

/** What one coin costs on average after buying more of it. */
export function buyMore(
  { known, costUsd }: Pick<HeldCost, "known" | "costUsd">,
  spendUsd: number,
  priceUsd: number
) {
  const bought = spendUsd / priceUsd;
  return { bought, averageUsd: (costUsd + spendUsd) / (known + bought) };
}

/** How far the price has to move until the coins are worth what they cost, in percent. */
export const untilEven = (averageUsd: number, priceUsd: number) =>
  (averageUsd / priceUsd - 1) * 100;

/** Other amounts to compare with the one that was typed. */
export const OTHER_AMOUNTS = [0.5, 2, 5, 10];
