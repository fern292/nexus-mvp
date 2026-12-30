import type { Range } from "@/lib/history";
import { owedCoin } from "@/lib/networks";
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
    : contract.includes(":")
      ? contract // a coin by its price id, or a token by its network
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
  coins: Record<
    string,
    { price: number; symbol?: string; confidence?: number; timestamp?: number }
  >;
}

/**
 * Current prices, by coin key. Tokens without a trustworthy price are left out.
 * Throws when the price service cannot be reached, so callers can keep the prices they have.
 * What someone owes costs as much as the coin they borrowed, below zero.
 */
export async function getPrices(contracts: string[]): Promise<PriceMap> {
  const unique = Array.from(new Set(contracts.map((c) => c.toLowerCase())));
  const batches: string[][] = [];
  for (let i = 0; i < unique.length; i += BATCH_SIZE) batches.push(unique.slice(i, i + BATCH_SIZE));

  const prices: PriceMap = new Map();
  const now = Date.now() / 1000;

  await Promise.all(
    batches.map(async (batch) => {
      const coinOf = (contract: string) => toCoin(owedCoin(contract) ?? contract);
      const coins = [...new Set(batch.map(coinOf))].join(",");
      const [current, change] = await Promise.all([
        getJson<CurrentResponse>(`/prices/current/${coins}`),
        // The 24h change is nice to have; the price is not worth losing over it.
        getJson<{ coins: Record<string, number> }>(`/percentage/${coins}?period=1d`).catch(
          () => ({ coins: {} }) as { coins: Record<string, number> }
        ),
      ]);

      for (const contract of batch) {
        const quote = current.coins[coinOf(contract)];
        if (!quote || !Number.isFinite(quote.price) || quote.price <= 0) continue;
        if ((quote.confidence ?? 1) < MIN_CONFIDENCE) continue;
        if (quote.timestamp && now - quote.timestamp > MAX_AGE_SECONDS) continue;
        const pct = change.coins[coinOf(contract)];
        prices.set(contract, {
          usd: owedCoin(contract) ? -quote.price : quote.price,
          change24h: typeof pct === "number" && Number.isFinite(pct) ? pct : null,
        });
      }
    })
  );

  return prices;
}

/** What coins are called for short, for those that aren't on the market page. */
export async function getSymbols(contracts: string[]): Promise<Map<string, string>> {
  const symbols = new Map<string, string>();
  for (let i = 0; i < contracts.length; i += BATCH_SIZE) {
    const batch = contracts.slice(i, i + BATCH_SIZE);
    const { coins } = await getJson<CurrentResponse>(
      `/prices/current/${batch.map(toCoin).join(",")}`
    ).catch((): CurrentResponse => ({ coins: {} }));
    for (const contract of batch) {
      const symbol = coins[toCoin(contract)]?.symbol;
      if (symbol) symbols.set(contract, String(symbol).slice(0, 40));
    }
  }
  return symbols;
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
const HOUR = 60 * 60;

/** How far apart the points of a coin's chart are, and how long one answer is good for. */
const STEPS: Record<Range, { days: number; step: number; keep: number }> = {
  "1D": { days: 1, step: HOUR / 2, keep: HOUR / 6 },
  "1W": { days: 7, step: 2 * HOUR, keep: HOUR / 2 },
  "1M": { days: 30, step: 8 * HOUR, keep: 2 * HOUR },
  "1Y": { days: 365, step: 3 * DAY, keep: 12 * HOUR },
};

/** One token's recorded prices over a stretch of time, oldest first. */
export async function getHistory(contract: string, range: Range) {
  const { days, step, keep } = STEPS[range];
  const coin = toCoin(contract);
  // The same start for everyone who asks within `keep`, so that they share one answer.
  const start = Math.floor(Date.now() / 1000 / keep) * keep - days * DAY;
  const span = Math.ceil((days * DAY) / step) + 1;
  const { coins } = await getJson<{
    coins: Record<string, { prices?: Array<{ timestamp: number; price: number }> }>;
  }>(
    `/chart/${encodeURIComponent(coin)}?start=${start}&span=${span}&period=${step / 60}m&searchWidth=${step / 60}m`,
    keep
  );
  const points = (coins[coin]?.prices ?? []).filter((p) => Number.isFinite(p.price) && p.price > 0);
  return points.map((p) => ({ at: new Date(p.timestamp * 1000), usd: p.price }));
}

/** What tokens cost around noon on one day, or by now when that is today. */
export async function getPricesOn(contracts: string[], day: Date): Promise<Map<string, number>> {
  const noon = day.getTime() / 1000 + DAY / 2;
  // To the ten minutes, so that those who ask about today share an answer too.
  const at = Math.min(noon, Math.floor(Date.now() / 600_000) * 600);
  const { coins } = await getJson<CurrentResponse>(
    `/prices/historical/${at}/${contracts.map(toCoin).join(",")}?searchWidth=12h`,
    DAY
  );
  const prices = new Map<string, number>();
  for (const contract of contracts) {
    const price = coins[toCoin(contract)]?.price;
    if (Number.isFinite(price) && price > 0) prices.set(contract, price);
  }
  return prices;
}

const BLOCK_DAYS = 500; // the most the service gives at once

/** What one token cost around noon on each of these days, written as 2026-03-14. */
export async function getDailyPrices(
  contract: string,
  days: string[]
): Promise<Map<string, number>> {
  const coin = toCoin(contract);
  const today = Math.floor(Date.now() / 1000 / DAY);
  // The same blocks of days for everyone, so that they share the answers.
  const blocks = new Set(
    days.map((day) => Math.floor(Date.parse(day) / 1000 / DAY / BLOCK_DAYS) * BLOCK_DAYS)
  );
  const prices = new Map<string, number>();
  await Promise.all(
    [...blocks].map(async (first) => {
      const span = Math.min(BLOCK_DAYS, today - first + 1);
      if (span < 1) return;
      const { coins } = await getJson<{
        coins: Record<string, { prices?: Array<{ timestamp: number; price: number }> }>;
      }>(
        `/chart/${encodeURIComponent(coin)}?start=${first * DAY + DAY / 2}&span=${span}&period=1d&searchWidth=12h`,
        span < BLOCK_DAYS ? HOUR : DAY
      );
      for (const { timestamp, price } of coins[coin]?.prices ?? []) {
        if (!Number.isFinite(price) || price <= 0) continue;
        const day = Math.round((timestamp - DAY / 2) / DAY);
        prices.set(new Date(day * DAY * 1000).toISOString().slice(0, 10), price);
      }
    })
  );
  return prices;
}

/** What several tokens cost around noon on several days, by day and then by token. */
export async function getPricesOnDays(
  contracts: string[],
  days: string[]
): Promise<Map<string, Map<string, number>>> {
  // One question for each day, or one for each stretch of a token, whichever are fewer.
  if (days.length <= contracts.length) {
    const found = await Promise.all(
      days.map(async (day) => [day, await getPricesOnDay(contracts, day)] as const)
    );
    return new Map(found);
  }
  const byDay = new Map(days.map((day) => [day, new Map<string, number>()] as const));
  await Promise.all(
    contracts.map(async (contract) => {
      const prices = await getDailyPrices(contract, days);
      for (const [day, own] of byDay) {
        const price = prices.get(day);
        if (price !== undefined) own.set(contract, price);
      }
    })
  );
  return byDay;
}

async function getPricesOnDay(contracts: string[], day: string) {
  const prices = new Map<string, number>();
  for (let i = 0; i < contracts.length; i += BATCH_SIZE) {
    const some = await getPricesOn(contracts.slice(i, i + BATCH_SIZE), new Date(day));
    for (const [contract, price] of some) prices.set(contract, price);
  }
  return prices;
}

const YEAR_DAYS = 365;
/** With fewer days than this, a highest price says little. */
const MIN_DAYS = 30;

/** The highest and lowest price of a coin in the year before today, going by one price a day. */
export async function getYearRange(
  contract: string
): Promise<{ high: number; low: number } | null> {
  const today = Math.floor(Date.now() / 1000 / DAY);
  const days = Array.from({ length: YEAR_DAYS }, (_, i) =>
    new Date((today - 1 - i) * DAY * 1000).toISOString().slice(0, 10)
  );
  const prices = await getDailyPrices(contract, days);
  const found = days.flatMap((day) => prices.get(day) ?? []);
  if (found.length < MIN_DAYS) return null;
  return { high: Math.max(...found), low: Math.min(...found) };
}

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
