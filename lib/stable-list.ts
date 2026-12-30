import type { ListedCoin } from "@/lib/market";

/** Where anyone sees whether the coins that are meant to be worth a dollar are. */
export const STABLECOINS = "/market/stablecoins";

export interface StableCoin extends Pick<ListedCoin, "contract" | "symbol" | "name" | "marketCap"> {
  id: string;
  price: number;
  /** The lowest of the last seven days, today included. Null when they aren't known. */
  lowest: number | null;
}

export interface StableCoins {
  data: StableCoin[];
  fetchedAt: number;
}

/** Half a cent is what trading alone does. More than a cent away, something is going on. */
const AT = 0.005;
const NEAR = 0.01;

export type Standing = "at" | "near" | "away";

/** How a coin that should be worth a dollar is doing. */
export function standingOf(price: number): Standing {
  // Rounded, as 1 - 0.995 is a little more than 0.005 for a computer.
  const off = Number(Math.abs(price - 1).toFixed(6));
  return off <= AT ? "at" : off <= NEAR ? "near" : "away";
}
