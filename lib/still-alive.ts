import type { CoinDetails } from "@/lib/coin-details";
import type { MarketCoin } from "@/lib/market-data";

/** Signs that a coin was given up, from what is known about every coin. */
export const STILL_ALIVE = "/market/still-alive";
export const alivePath = (coin: string) => `${STILL_ALIVE}?${new URLSearchParams({ coin })}`;

export interface AliveSign {
  id: "traded" | "fallen" | "size" | "website" | "code";
  tone: "good" | "careful" | "stop";
}

/** Dollars traded in a day, all exchanges together. */
const ALMOST_NOTHING = 10_000;
const LITTLE = 250_000;
const TINY = 1_000_000;

/** How far it is below its record, from 0 to 1. Null when nobody knows. */
export const fallOf = (price: number | null, high: CoinDetails["high"]) =>
  price && high && high.price > 0 ? Math.max(0, 1 - price / high.price) : null;

/** What is unknown gives no sign, as that says nothing bad about a coin. */
export function readSigns(
  coin: Pick<MarketCoin, "price" | "volume24h" | "marketCap">,
  details: CoinDetails | null
): AliveSign[] {
  const signs: AliveSign[] = [];
  const { volume24h: traded, marketCap } = coin;
  if (traded !== null) {
    const tone = traded < ALMOST_NOTHING ? "stop" : traded < LITTLE ? "careful" : "good";
    signs.push({ id: "traded", tone });
  }
  if (marketCap) signs.push({ id: "size", tone: marketCap < TINY ? "careful" : "good" });
  if (!details) return signs;
  const fall = fallOf(coin.price, details.high);
  if (fall !== null) signs.push({ id: "fallen", tone: fall >= 0.9 ? "careful" : "good" });
  const has = (label: string) => details.links.some((l) => l.label === label);
  signs.push({ id: "website", tone: has("Website") ? "good" : "careful" });
  signs.push({ id: "code", tone: has("Source code") ? "good" : "careful" });
  return signs;
}

export type Verdict = "alive" | "doubtful" | "dead" | "unknown";

export function verdictOf(signs: AliveSign[]): Verdict {
  // Without knowing whether anyone trades it, the rest says too little.
  if (!signs.some((s) => s.id === "traded")) return "unknown";
  if (signs.some((s) => s.tone === "stop")) return "dead";
  return signs.filter((s) => s.tone === "careful").length >= 2 ? "doubtful" : "alive";
}
