import type { NamedCoin } from "@/lib/coin-names";

export const FAMILY_SHEET = "/portfolio/family-sheet";
/** Coins worth less than this are only counted, as nobody would look for them. In dollars. */
export const MIN_USD = 1;

/** A wallet, or a portfolio kept by hand, with what is in it. */
export interface SheetPlace {
  id: string;
  /** What its owner calls it. Null for a wallet without a name. */
  name: string | null;
  /** None for a portfolio kept by hand. */
  address: string | null;
  /** Where its address works, such as "Bitcoin". Null for Ethereum and the networks like it. */
  network: string | null;
  totalUsd: number;
  coins: Array<{ coin: NamedCoin; amount: number; valueUsd: number | null }>;
  /** How many are left out as they are worth so little. */
  smaller: number;
}
