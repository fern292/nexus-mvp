import type { NamedCoin } from "@/lib/coin-names";

/** Where someone writes down at which prices they want to sell. */
export const SELL_PLAN = "/portfolio/sell-plan";

export interface SellStep {
  id: string;
  contract: string;
  name: string;
  symbol: string;
  /** In dollars, and how many coins. */
  price: number;
  amount: number;
  /** When its owner was told that the price was reached. */
  toldAt: string | null;
}

export interface HeldCoin {
  coin: NamedCoin;
  amount: number;
  priceUsd: number;
}

export interface SellPlan {
  /** The lowest price of each coin first. */
  steps: SellStep[];
  /** What they have now, the most valuable first. */
  held: HeldCoin[];
}

/** What all steps of a coin come to, and how much of it stays. */
export function sumUp(steps: Array<Pick<SellStep, "price" | "amount">>, held: number) {
  const amount = steps.reduce((sum, s) => sum + s.amount, 0);
  return {
    amount,
    usd: steps.reduce((sum, s) => sum + s.amount * s.price, 0),
    left: Math.max(0, held - amount),
    // Numbers with many digits don't add up to exactly all of it.
    isTooMuch: amount > held * 1.000001,
  };
}
