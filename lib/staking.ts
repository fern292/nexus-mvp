import { readMoney } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";

export const STAKING = "/market/staking";

/** Coins that can be staked and for which rates are known, the largest first. */
export const STAKED_COINS = [
  { id: "ethereum", name: "Ethereum", symbol: "ETH" },
  { id: "binancecoin", name: "BNB", symbol: "BNB" },
  { id: "solana", name: "Solana", symbol: "SOL" },
  { id: "tron", name: "TRON", symbol: "TRX" },
  { id: "hyperliquid", name: "Hyperliquid", symbol: "HYPE" },
  { id: "avalanche-2", name: "Avalanche", symbol: "AVAX" },
] as const;

export type StakedCoin = (typeof STAKED_COINS)[number]["id"];

export interface StakingRate {
  coin: StakedCoin;
  /** What it earned in a year, in percent, going by the last 30 days. The middle of the services. */
  rate: number;
  low: number;
  high: number;
  services: string[];
}

export interface StakingAnswer {
  /** When the rates were read. */
  at: number;
  rates: StakingRate[];
}

export interface AskedStaking {
  amount: number;
  code: string;
  coin: StakedCoin | null;
  /** In percent a year. Null for the usual rate of the coin. */
  rate: number | null;
}

/** What the price could do in that year, in percent. */
export const PRICE_CHANGES = [-50, -25, -10, 0, 10, 25, 50];

export const isStakedCoin = (value: unknown): value is StakedCoin =>
  STAKED_COINS.some(({ id }) => id === value);

/** Above this it isn't staking but a scam or a typing mistake. */
export const MAX_RATE = 1000;
export const isRate = (percent: number) => percent >= 0 && percent <= MAX_RATE;

/** Large networks pay less than this. A site that offers more deserves a warning. */
export const HIGH_RATE = 20;

/** What an amount comes to after a year of staking, when the price also does something. */
export function afterYear(amount: number, rate: number, change: number) {
  const without = amount * (1 + change / 100);
  const staked = without * (1 + rate / 100);
  return { without, staked, profit: staked - amount };
}

/** How far the price can fall, in percent, before a year of rewards is gone. */
export const eatenBy = (rate: number) => (rate / (100 + rate)) * 100;

/** An address that opens the same calculation again. */
export function stakingPath({ amount, code, coin, rate }: Partial<AskedStaking>) {
  const query = new URLSearchParams();
  if (coin) query.set("coin", coin);
  if (amount !== undefined) query.set("amount", plainNumber(amount));
  if (code) query.set("currency", code);
  if (typeof rate === "number") query.set("rate", plainNumber(rate));
  return `${STAKING}?${query}`;
}

/** What such an address asks. Whatever is missing or wrong in it is left out. */
export function readStakingQuestion(
  query: Record<string, string | string[] | undefined>
): Partial<AskedStaking> {
  const { coin, rate } = query;
  const percent = typeof rate === "string" && /^\d+(\.\d+)?$/.test(rate) ? Number(rate) : NaN;
  return {
    ...readMoney(query),
    ...(isStakedCoin(coin) && { coin }),
    ...(isRate(percent) && { rate: percent }),
  };
}
