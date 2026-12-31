/** Whether there are enough buyers for all that someone has of a coin. */
export const SELL_ALL = "/market/could-i-sell";
export const sellAllPath = (coin: string) => `${SELL_ALL}?${new URLSearchParams({ coin })}`;

/** Selling this much of what is traded in a day usually isn't noticed. */
export const QUIET_SHARE = 0.01;
const SLOW_SHARE = 0.1;

export type Ease = "easy" | "parts" | "slow" | "hard" | "unknown";

export interface SellAnswer {
  ease: Ease;
  /** How much of what is traded in a day it would be, from 0. Null when nobody knows. */
  share: number | null;
  /** For how many days it would have to be sold to go unnoticed. */
  days: number | null;
}

/** The price and what was traded in a day are in the same money. */
export function couldSell(
  amount: number,
  price: number | null,
  tradedPerDay: number | null
): SellAnswer {
  if (!price || tradedPerDay === null) return { ease: "unknown", share: null, days: null };
  if (tradedPerDay <= 0) return { ease: "hard", share: null, days: null };
  const share = (amount * price) / tradedPerDay;
  const ease =
    share <= QUIET_SHARE ? "easy" : share <= SLOW_SHARE ? "parts" : share <= 1 ? "slow" : "hard";
  return { ease, share, days: Math.max(1, Math.ceil(share / QUIET_SHARE - 1e-9)) };
}
