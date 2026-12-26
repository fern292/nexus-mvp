import type { Holding } from "@/lib/chain";
import type { PriceMap } from "@/lib/prices";
import { ETH, KNOWN_TOKENS, NATIVE, type Token } from "@/lib/tokens";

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
};

const bySymbol = (symbol: string): Token => {
  const token = symbol === "ETH" ? ETH : KNOWN_TOKENS.find((t) => t.symbol === symbol);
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

export function demoHoldings(address: string): Holding[] {
  return DEMO_HOLDINGS[address] ?? [];
}

/** Sample prices that drift by up to 1% over an hour, so refreshing shows something happen. */
export function demoPrices(contracts: string[], now: number = Date.now()): PriceMap {
  const prices: PriceMap = new Map();
  for (const contract of contracts) {
    const token = contract === NATIVE ? ETH : KNOWN_TOKENS.find((t) => t.contract === contract);
    const sample = token && SAMPLE_PRICES[token.symbol];
    if (!token || !sample) continue;
    const isStable = token.symbol === "USDC";
    const phase = token.symbol.charCodeAt(0) + token.symbol.charCodeAt(1);
    const drift = isStable ? 0 : 0.01 * Math.sin((now / 3_600_000) * 2 * Math.PI + phase);
    prices.set(contract, { usd: sample.usd * (1 + drift), change24h: sample.change24h });
  }
  return prices;
}
