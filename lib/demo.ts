import type { Holding } from "@/lib/chain";
import type { PriceMap } from "@/lib/prices";
import { COINS, ETH, KNOWN_TOKENS, type Token } from "@/lib/tokens";

// Sample data for demo mode. None of it is read from Ethereum, and the addresses are made up.

export const DEMO_WALLETS = [
  { address: "0xde30000000000000000000000000000000000001", label: "Main wallet" },
  { address: "0xde30000000000000000000000000000000000002", label: "Savings" },
];

const SAMPLE_PRICES: Record<string, { usd: number; change24h: number }> = {
  ETH: { usd: 1580, change24h: 2.4 },
  ENJ: { usd: 0.0154, change24h: 6.8 },
  USDC: { usd: 1, change24h: 0.01 },
  LINK: { usd: 7.83, change24h: -3.1 },
  UNI: { usd: 4.43, change24h: 1.2 },
  WBTC: { usd: 49400, change24h: 0.9 },
  AAVE: { usd: 94.2, change24h: -12.6 },
  SAND: { usd: 0.0288, change24h: -1.7 },
  BTC: { usd: 49300, change24h: 0.8 },
  SOL: { usd: 60, change24h: 3.6 },
};

/** The tokens a visitor can add by hand: those with a sample price. */
export const DEMO_TOKENS = [ETH, ...COINS, ...KNOWN_TOKENS].filter(
  (t) => t.symbol in SAMPLE_PRICES
);

const bySymbol = (symbol: string): Token => {
  const token = DEMO_TOKENS.find((t) => t.symbol === symbol);
  if (!token) throw new Error(`Unknown demo token ${symbol}`);
  return token;
};

/** `tokens` is written with at most six decimals, which every demo token supports. */
const hold = (symbol: string, tokens: number): Holding => {
  const token = bySymbol(symbol);
  const micros = BigInt(Math.round(tokens * 1_000_000));
  return { ...token, balance: (micros * BigInt(10) ** BigInt(token.decimals - 6)).toString() };
};

const DEMO_HOLDINGS: Record<string, Holding[]> = {
  [DEMO_WALLETS[0].address]: [
    hold("ETH", 3.482),
    hold("ENJ", 48250),
    hold("USDC", 1240.5),
    hold("LINK", 85.2),
    hold("AAVE", 6.75),
    hold("SAND", 3100),
  ],
  [DEMO_WALLETS[1].address]: [hold("WBTC", 0.0415), hold("ETH", 1.25), hold("UNI", 112)],
};

/** A portfolio typed in by hand, with no wallet behind it. */
export const DEMO_LONG_TERM = [hold("BTC", 0.12), hold("SOL", 45), hold("LINK", 300)];

export function demoHoldings(address: string): Holding[] {
  return DEMO_HOLDINGS[address] ?? [];
}

/** Sample prices that drift by up to 1% over an hour, so refreshing shows something happen. */
export function demoPrices(contracts: string[], now: number = Date.now()): PriceMap {
  const prices: PriceMap = new Map();
  for (const contract of contracts) {
    const token = DEMO_TOKENS.find((t) => t.contract === contract);
    if (!token) continue;
    const sample = SAMPLE_PRICES[token.symbol];
    const isStable = token.symbol === "USDC";
    const phase = token.symbol.charCodeAt(0) + token.symbol.charCodeAt(1);
    const drift = isStable ? 0 : 0.01 * Math.sin((now / 3_600_000) * 2 * Math.PI + phase);
    prices.set(contract, { usd: sample.usd * (1 + drift), change24h: sample.change24h });
  }
  return prices;
}

/** A made-up week that ends at the sample price, and moved by its 24-hour change on the last day. */
export function demoTrends(contracts: string[]): Map<string, number[]> {
  const trends = new Map<string, number[]>();
  for (const [contract, { usd, change24h }] of demoPrices(contracts)) {
    const seed =
      contract.charCodeAt(contract.length - 1) + contract.charCodeAt(5 % contract.length);
    const yesterday = usd / (1 + (change24h ?? 0) / 100);
    const isStable = Math.abs(change24h ?? 0) < 0.1;
    trends.set(
      contract,
      Array.from({ length: 42 }, (_, i) => {
        const wave =
          0.022 * Math.sin(i / (2.4 + (seed % 7) * 0.7) + seed) +
          0.006 * Math.sin(i * (0.9 + (seed % 5) * 0.13) + seed);
        const slope = (((seed % 9) - 5) / 100) * (1 - i / 36);
        if (i < 36) return yesterday * (1 + (isStable ? 0 : slope + wave * (1 - i / 40)));
        return yesterday + ((usd - yesterday) * (i - 35)) / 6;
      })
    );
  }
  return trends;
}
