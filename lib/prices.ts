import { demoPrices, demoTrends } from "@/lib/demo";
import { marketCoins } from "@/lib/market-data";
import { NATIVE } from "@/lib/tokens";

export interface Price {
  usd: number;
  /** Percent, so -3.2 means down 3.2% in 24 hours. Null when unknown. */
  change24h: number | null;
}

/** Keyed the way Asset.contract stores tokens: an address, "native", or a coin's price id. */
export type PriceMap = Map<string, Price>;

const BATCH_SIZE = 50;
const MIN_CONFIDENCE = 0.5;
const MAX_AGE_SECONDS = 24 * 60 * 60;

// DefiLlama's public price API: no key, looks tokens up by contract address.
const baseUrl = () => process.env.PRICE_API_URL || "https://coins.llama.fi";

const toCoin = (contract: string) =>
  contract === NATIVE
    ? "coingecko:ethereum"
    : contract.startsWith("coingecko:")
      ? contract
      : `ethereum:${contract.toLowerCase()}`;

async function getJson<T>(path: string, maxAgeSeconds = 60): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: maxAgeSeconds },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Price API answered HTTP ${res.status}`);
  return (await res.json()) as T;
}

interface CurrentResponse {
  coins: Record<string, { price: number; confidence?: number; timestamp?: number }>;
}

/**
 * Current prices for Ethereum mainnet tokens. Tokens without a trustworthy price are left out.
 * Throws when the price service cannot be reached, so callers can keep the prices they have.
 */
export async function getPrices(contracts: string[]): Promise<PriceMap> {
  const unique = Array.from(new Set(contracts.map((c) => c.toLowerCase())));
  const batches: string[][] = [];
  for (let i = 0; i < unique.length; i += BATCH_SIZE) batches.push(unique.slice(i, i + BATCH_SIZE));

  const prices: PriceMap = new Map();
  const now = Date.now() / 1000;

  await Promise.all(
    batches.map(async (batch) => {
      const coins = batch.map(toCoin).join(",");
      const [current, change] = await Promise.all([
        getJson<CurrentResponse>(`/prices/current/${coins}`),
        // The 24h change is nice to have; the price is not worth losing over it.
        getJson<{ coins: Record<string, number> }>(`/percentage/${coins}?period=1d`).catch(
          () => ({ coins: {} }) as { coins: Record<string, number> }
        ),
      ]);

      for (const contract of batch) {
        const quote = current.coins[toCoin(contract)];
        if (!quote || !Number.isFinite(quote.price) || quote.price <= 0) continue;
        if ((quote.confidence ?? 1) < MIN_CONFIDENCE) continue;
        if (quote.timestamp && now - quote.timestamp > MAX_AGE_SECONDS) continue;
        const pct = change.coins[toCoin(contract)];
        prices.set(contract, {
          usd: quote.price,
          change24h: typeof pct === "number" && Number.isFinite(pct) ? pct : null,
        });
      }
    })
  );

  return prices;
}

/** Sample prices for demo accounts, live ones for everyone else. */
export async function fetchPrices(contracts: string[], isDemo: boolean): Promise<PriceMap> {
  if (!isDemo) return getPrices(contracts);
  const prices = demoPrices(contracts);
  const missing = new Set(contracts.filter((c) => !prices.has(c)));
  if (missing.size === 0) return prices;
  // A coin the visitor picked from the market page, which has real prices in the demo too.
  for (const { contract, price, change24h } of await marketCoins()) {
    if (price !== null && missing.has(contract)) prices.set(contract, { usd: price, change24h });
  }
  return prices;
}

/** How far prices moved in an hour and in a week, in percent. Unknown ones are left out. */
export async function getMoves(contracts: string[]) {
  const coins = contracts.slice(0, BATCH_SIZE).map(toCoin).join(",");
  const read = (period: string) =>
    getJson<{ coins: Record<string, number> }>(`/percentage/${coins}?period=${period}`)
      .then((answer) => answer.coins)
      .catch((): Record<string, number> => ({}));
  const [hour, week] = await Promise.all([read("1h"), read("1w")]);
  return (contract: string) => ({
    change1h: hour[toCoin(contract)] ?? null,
    change7d: week[toCoin(contract)] ?? null,
  });
}

const DAY = 24 * 60 * 60; // in seconds, as the price service counts
const TREND_COINS = 10;
const TREND_POINTS = 42; // every four hours for a week

/**
 * Each token's price over the last seven days, oldest first. Tokens without a whole week behind
 * them are left out, so a line is only ever drawn from prices that were really recorded.
 */
export async function getTrends(contracts: string[]): Promise<Map<string, number[]>> {
  const unique = Array.from(new Set(contracts.map((c) => c.toLowerCase())));
  const trends = new Map<string, number[]>();
  const weekAgo = Date.now() / 1000 - 7 * DAY;
  const batches: string[][] = [];
  for (let i = 0; i < unique.length; i += TREND_COINS) {
    batches.push(unique.slice(i, i + TREND_COINS));
  }
  await Promise.all(
    batches.map(async (batch) => {
      const { coins } = await getJson<{
        coins: Record<string, { prices?: Array<{ timestamp: number; price: number }> }>;
      }>(
        `/chart/${batch.map(toCoin).join(",")}?span=${TREND_POINTS}&period=4h&searchWidth=2h`,
        60 * 60
      );
      for (const contract of batch) {
        const points = (coins[toCoin(contract)]?.prices ?? []).filter(
          (p) => Number.isFinite(p.price) && p.price > 0
        );
        if (points.length < TREND_POINTS / 2 || points[0].timestamp > weekAgo + DAY) continue;
        trends.set(
          contract,
          points.map((p) => p.price)
        );
      }
    })
  );
  return trends;
}

export function fetchTrends(contracts: string[], isDemo: boolean): Promise<Map<string, number[]>> {
  return isDemo ? Promise.resolve(demoTrends(contracts)) : getTrends(contracts);
}
