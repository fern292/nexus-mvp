import type { Holding } from "@/lib/chain";
import type { PriceMap } from "@/lib/prices";
import { COINS, ETH, KNOWN_TOKENS, type Token } from "@/lib/tokens";

// What a demo account starts with. The coins are made up, and their prices are the real ones.

/** Stand in for real prices when a demo starts while the price service doesn't answer. */
const FALLBACK_PRICES: Record<string, { usd: number; change24h: number }> = {
  ETH: { usd: 1580, change24h: 2.4 },
  ENJ: { usd: 0.0154, change24h: 6.8 },
  USDC: { usd: 1, change24h: 0.01 },
  LINK: { usd: 7.83, change24h: -3.1 },
  UNI: { usd: 4.43, change24h: 1.2 },
  WBTC: { usd: 49400, change24h: 0.9 },
  AAVE: { usd: 94.2, change24h: -5.6 },
  SAND: { usd: 0.0288, change24h: -1.7 },
  BTC: { usd: 49300, change24h: 0.8 },
  SOL: { usd: 60, change24h: 3.6 },
};

const TOKENS = [ETH, ...COINS, ...KNOWN_TOKENS].filter((t) => t.symbol in FALLBACK_PRICES);

export const demoToken = (symbol: string): Token => {
  const token = TOKENS.find((t) => t.symbol === symbol);
  if (!token) throw new Error(`Unknown demo token ${symbol}`);
  return token;
};

/** `tokens` is written with at most six decimals, which every demo token supports. */
const hold = (symbol: string, tokens: number): Holding => {
  const token = demoToken(symbol);
  const micros = BigInt(Math.round(tokens * 1_000_000));
  return { ...token, balance: (micros * BigInt(10) ** BigInt(token.decimals - 6)).toString() };
};

/** The wallet a visitor signs in with. Its address is new every time. */
export const DEMO_WALLET = {
  label: "Demo wallet",
  holdings: [
    hold("ETH", 3.482),
    hold("ENJ", 48250),
    hold("USDC", 1240.5),
    hold("LINK", 85.2),
    hold("AAVE", 6.75),
    hold("SAND", 3100),
  ],
};

/** A second one that it follows. The address is made up. */
export const DEMO_SAVINGS = {
  label: "Demo savings",
  address: "0xde30000000000000000000000000000000000002",
  holdings: [hold("WBTC", 0.0415), hold("ETH", 1.25), hold("UNI", 112)],
};

/** A portfolio typed in by hand, with no wallet behind it. */
export const DEMO_LONG_TERM = [hold("BTC", 0.12), hold("SOL", 45), hold("LINK", 300)];

/**
 * When the demo's coins were bought: how many days ago, and what part of them each time. They add
 * up to what is there. `factor` stands in for that day's price when nobody knows it.
 */
type Times = Array<[daysAgo: number, part: number]>;
export const DEMO_FACTORS: Record<number, number> = {
  // Only for a coin that went down, so that one sale is of coins kept for over a year.
  480: 1.4,
  300: 0.82,
  160: 1.15,
  100: 1.1,
  70: 0.7,
  45: 1.06,
};
export const DEMO_WALLET_PURCHASES: Record<string, Times> = {
  ETH: [
    [300, 0.4],
    [160, 0.35],
    [45, 0.25],
  ],
  ENJ: [
    [300, 0.7],
    [45, 0.3],
  ],
  USDC: [[45, 1]],
  LINK: [[160, 1]],
  AAVE: [
    [160, 0.6],
    [45, 0.4],
  ],
  SAND: [[480, 1]],
  WBTC: [[160, 1]],
  UNI: [
    [300, 0.5],
    [160, 0.5],
  ],
};
/** Of the portfolio kept by hand. */
export const DEMO_TYPED_PURCHASES: Record<string, Times> = {
  BTC: [
    [300, 0.6],
    [45, 0.4],
  ],
  SOL: [
    [300, 0.6],
    [45, 0.4],
  ],
  LINK: [
    [300, 0.5],
    [45, 0.5],
  ],
};
/** Staking rewards, which came out of what is there: how many days ago, and how many coins. */
export const DEMO_REWARDS: Record<string, Array<[daysAgo: number, amount: number]>> = {
  SOL: [
    [100, 0.21],
    [70, 0.22],
    [45, 0.23],
  ],
};
/**
 * Coins that were sold again, on top of what is there. Prices are real, so which coin was up or
 * down on that day isn't known beforehand: the first of these that was is taken.
 */
export const DEMO_SALES = [
  { isGain: true, daysAgo: 100, part: 0.2, symbols: ["SOL", "BTC"] },
  { isGain: false, daysAgo: 70, part: 0.25, symbols: ["SAND", "UNI", "ENJ", "AAVE"] },
];

export const fallbackPrices = (): PriceMap =>
  new Map(TOKENS.map((t) => [t.contract, FALLBACK_PRICES[t.symbol]]));
