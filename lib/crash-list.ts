import type { NamedCoin } from "@/lib/coin-names";

/** Where someone sees what past crashes would do to what they have now. */
export const CRASHES = "/portfolio/crash";

/** Bitcoin's highest and lowest day of each, and the first day it was back. By one price a day. */
export const PAST_CRASHES = [
  { id: "2025", from: "2025-10-07", to: "2026-12-05", backOn: null },
  { id: "2021", from: "2021-11-09", to: "2022-11-22", backOn: "2024-03-08" },
  { id: "2020", from: "2020-02-12", to: "2020-03-16", backOn: "2020-07-28" },
  { id: "2017", from: "2017-12-16", to: "2018-12-15", backOn: "2020-12-16" },
] as const;

export interface CrashCoin {
  coin: NamedCoin;
  valueUsd: number;
  /** What its price did from the one day to the other, in percent. */
  change: number;
  /** It had no price back then, so it is counted like Ethereum. */
  isGuess: boolean;
}

export interface Crash {
  id: string;
  from: string;
  to: string;
  backOn: string | null;
  /** The most valuable first. */
  coins: CrashCoin[];
}

export interface CrashAnswer {
  totalUsd: number;
  crashes: Crash[];
}

/** What is left of everything, in dollars. */
export const leftOf = (coins: Array<Pick<CrashCoin, "valueUsd" | "change">>) =>
  coins.reduce((sum, c) => sum + c.valueUsd * (1 + c.change / 100), 0);

/** How much what is left has to rise to be back where it was, in percent. */
export const wayBack = (before: number, after: number) => (before / after - 1) * 100;

/** The share of everything that had no price back then, in percent. */
export function guessedShare(coins: CrashCoin[]) {
  const sum = (some: CrashCoin[]) => some.reduce((total, c) => total + c.valueUsd, 0);
  const all = sum(coins);
  return all > 0 ? (sum(coins.filter((c) => c.isGuess)) / all) * 100 : 0;
}
