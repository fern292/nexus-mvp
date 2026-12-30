import type { PoolMethod, PoolOutcome, Sellable } from "@/lib/what-if";

/** What the United States lets losses take off other income in a year. */
export const INCOME_LIMIT_USD = 3000;
/** What someone in the UK can gain in a tax year before paying any tax, in pounds. */
export const UK_FREE = 3000;
/** Less than this isn't worth a sale. */
const MIN_LOSS_USD = 1;

/**
 * The part of a coin to sell for the largest loss, from 0 to 1. The coins bought first go first, so
 * a purchase that lost money only counts once everything bought before it is sold too.
 */
export function partWithMostLoss(
  { held, price, lots }: Sellable<unknown>,
  /** Whether coins bought on a day count for taxes when they are sold now. */
  counts: (boughtOn: string) => boolean = () => true
): number {
  let amount = 0;
  let gain = 0;
  let best = { amount: 0, gain: -MIN_LOSS_USD };
  for (const lot of lots) {
    const sold = Math.min(held - amount, lot.amount);
    if (sold <= 0) break;
    amount += sold;
    if (counts(lot.boughtOn)) gain += sold * (price - lot.each);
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

/**
 * Of several parts of a coin that could be sold, the one with the largest loss. The smaller part
 * when more makes no difference, and null when none has a loss worth a sale.
 */
export function mostLoss(outcomes: PoolOutcome[]): (PoolOutcome & { gain: number }) | null {
  let best: (PoolOutcome & { gain: number }) | null = null;
  for (const outcome of outcomes) {
    const { gain } = outcome;
    // The lines are rounded to cents.
    if (gain !== null && gain < (best ? best.gain - 0.01 : -MIN_LOSS_USD)) {
      best = { ...outcome, gain };
    }
  }
  return best;
}

/**
 * The same where a loss never comes off other income. `counts` is how much less there is to pay tax
 * on this year: in the UK what was above the tax-free part, and in Canada half of the gain. In
 * Brazil a loss does nothing.
 */
export function spreadPooledLoss(loss: number, gainSoFar: number, method: PoolMethod) {
  if (method === "brazil") return { againstGains: 0, counts: 0, later: 0 };
  const againstGains = Math.min(loss, Math.max(0, gainSoFar));
  const counts =
    method === "uk" ? Math.min(loss, Math.max(0, gainSoFar - UK_FREE)) : againstGains / 2;
  return { againstGains, counts, later: loss - againstGains };
}
