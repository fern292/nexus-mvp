import type { Move, Purchase } from "@/lib/position";
import { matchAverage, matchSales, openLots, type TaxMethod } from "@/lib/tax-report";

/** How many days before and after a sale at a loss a purchase can get in the way of it. */
const NEAR_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A day a coin was sold at a loss, with purchases of the same coin around it. */
export interface BuyBack {
  soldOn: string;
  lossUsd: number;
  /** The days of those purchases, the earliest first. */
  boughtOn: string[];
}

const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS;

/**
 * The sales at a loss of one coin that have a purchase within 30 days. Coins bought before the
 * sale only count when some of them were left after it: selling what you just bought isn't buying
 * it back. Rewards and gifts weren't bought.
 *
 * The UK has nothing to warn about, as its way of matching has done something with them already.
 * The other countries have no such number of days, or no clear one.
 */
export function findBuyBacks(
  trades: Purchase[],
  method: TaxMethod = "first",
  moves: Move[] = []
): BuyBack[] {
  if (method !== "first" && method !== "average") return [];
  const lots = method === "average" ? matchAverage(null, trades) : matchSales(null, trades, moves);
  const losses = new Map<string, number>();
  for (const { soldOn, gainUsd } of lots) {
    if (gainUsd !== null && gainUsd < 0) losses.set(soldOn, (losses.get(soldOn) ?? 0) - gainUsd);
  }
  const bought = trades.filter((t) => t.kind === "BUY" && !t.isReward && t.paidUsd > 0);
  return [...losses]
    .map(([soldOn, lossUsd]) => {
      const left = openLots(
        trades.filter((t) => t.boughtOn <= soldOn),
        moves.filter((m) => m.day <= soldOn)
      );
      const near = bought
        .map((t) => t.boughtOn)
        .filter((day) => daysApart(day, soldOn) <= NEAR_DAYS)
        .filter((day) => day > soldOn || left.some((lot) => lot.boughtOn === day));
      return { soldOn, lossUsd, boughtOn: [...new Set(near)].sort() };
    })
    .filter(({ boughtOn }) => boughtOn.length > 0)
    .sort((a, b) => a.soldOn.localeCompare(b.soldOn));
}
