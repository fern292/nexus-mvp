import type { Sellable } from "@/lib/what-if";

/** What the United States lets losses take off other income in a year. */
export const INCOME_LIMIT_USD = 3000;
/** Less than this isn't worth a sale. */
const MIN_LOSS_USD = 1;

/**
 * The part of a coin to sell for the largest loss, from 0 to 1. The coins bought first go first, so
 * a purchase that lost money only counts once everything bought before it is sold too.
 */
export function partWithMostLoss({ held, price, lots }: Sellable<unknown>): number {
  let amount = 0;
  let gain = 0;
  let best = { amount: 0, gain: -MIN_LOSS_USD };
  for (const lot of lots) {
    const sold = Math.min(held - amount, lot.amount);
    if (sold <= 0) break;
    amount += sold;
    gain += sold * (price - lot.each);
    if (gain < best.gain) best = { amount, gain };
  }
  return best.amount / held;
}

/** Where a loss goes, next to what this year's sales made so far. All of them are zero or more. */
export function spreadLoss(lossUsd: number, gainSoFarUsd: number) {
  const againstGains = Math.min(lossUsd, Math.max(0, gainSoFarUsd));
  // Losses taken before this one use up the same limit.
  const room = Math.max(0, INCOME_LIMIT_USD + Math.min(0, gainSoFarUsd));
  const againstIncome = Math.min(lossUsd - againstGains, room);
  return { againstGains, againstIncome, later: lossUsd - againstGains - againstIncome };
}
