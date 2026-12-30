import { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { COIN_PREFIX, COINS, NATIVE } from "@/lib/tokens";
import { logError } from "@/lib/log";

export interface MarketCoin {
  /** CoinGecko's name for it. */
  id: string;
  /** The key the rest of Folioheron stores it under: an Ethereum address, "native" or a coin's id. */
  contract: string;
  symbol: string;
  name: string;
  image: string;
  /** Among the largest. The others are there because someone added or watches them. */
  isTop: boolean;
  rank: number | null;
  price: number | null;
  marketCap: number | null;
  volume24h: number | null;
  supply: number | null;
  change1h: number | null;
  change24h: number | null;
  change7d: number | null;
}

/** Every coin there is, taken together. */
export interface MarketTotals {
  marketCap: number;
  marketCapChange24h: number | null;
  volume24h: number | null;
  volumeChange24h: number | null;
  /** How much of the market cap is Bitcoin's and Ethereum's, in percent. */
  bitcoin: number | null;
  ethereum: number | null;
  /** From 0, extreme fear, to 100, extreme greed. */
  mood: number | null;
}

/** Each coin's price over the last seven days, by its id, oldest first. */
export type MarketTrends = Record<string, number[]>;

export interface Market {
  coins: MarketCoin[];
  /** Null when they couldn't be read. */
  totals: MarketTotals | null;
  fetchedAt: number;
}

/** Which coin an address belongs to. Ethereum's apart, as Folioheron stores those by address. */
interface Addresses {
  ethereum: Record<string, string>;
  other: Record<string, string>;
}

const PAGES = 4;
const PER_PAGE = 250; // the most CoinGecko gives at once
const FRESH_MS = 5 * 60 * 1000;
/** The small lines hardly change in an hour, and make each page ten times as large. */
const TRENDS_FRESH_MS = 60 * 60 * 1000;
const TREND_HOURS = 168;
const TREND_POINTS = 28;
const ADDRESSES_FRESH_MS = 24 * 60 * 60 * 1000;
/** How long to leave the price service alone after an attempt, whether it worked or not. */
const RETRY_MS = 60 * 1000;
/** How long one server keeps what it read from the database. */
const MEMORY_MS = 30 * 1000;

const baseUrl = () => process.env.MARKET_API_URL || "https://api.coingecko.com/api/v3";

/**
 * Without a key the service answers about five times a minute, and then says how long to wait.
 * That can be a whole minute, which only a visitor with nothing to look at yet is worth.
 */
export async function getJson<T>(
  path: string,
  { timeout = 10_000, isPatient = false } = {}
): Promise<T> {
  const key = process.env.COINGECKO_API_KEY;
  const ask = () =>
    fetch(`${baseUrl()}${path}`, {
      headers: { Accept: "application/json", ...(key ? { "x-cg-demo-api-key": key } : {}) },
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
  let res = await ask();
  for (let left = isPatient ? 3 : 1; left > 0; left--) {
    if (res.status < 500 && !(res.status === 429 && isPatient)) break;
    const seconds = Number(res.headers.get("retry-after")) || 1;
    await new Promise((resolve) => setTimeout(resolve, Math.min(seconds, 20) * 1000));
    res = await ask();
  }
  if (!res.ok) throw new Error(`Market service answered HTTP ${res.status}`);
  return (await res.json()) as T;
}

interface Quote {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  total_volume: number | null;
  circulating_supply: number | null;
  total_supply?: number | null;
  max_supply?: number | null;
  price_change_percentage_1h_in_currency: number | null;
  price_change_percentage_24h_in_currency: number | null;
  price_change_percentage_7d_in_currency: number | null;
  ath?: number | null;
  ath_date?: string | null;
  sparkline_in_7d?: { price?: Array<number | null> } | null;
}

const COLUMNS = "vs_currency=usd&price_change_percentage=1h,24h,7d";
export const number = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
/** The service writes 0 for what it doesn't know. */
export const amount = (value: unknown) => number(value) || null;

const toCoin = (q: Quote, contract: string, isTop: boolean): MarketCoin => ({
  id: q.id,
  contract,
  symbol: String(q.symbol).toUpperCase().slice(0, 40),
  name: String(q.name).slice(0, 60),
  image: q.image ?? "",
  isTop,
  rank: number(q.market_cap_rank),
  price: amount(q.current_price),
  marketCap: amount(q.market_cap),
  volume24h: amount(q.total_volume),
  supply: amount(q.circulating_supply),
  change1h: number(q.price_change_percentage_1h_in_currency),
  change24h: number(q.price_change_percentage_24h_in_currency),
  change7d: number(q.price_change_percentage_7d_in_currency),
});

const OWN_KEYS = new Map([
  ["ethereum", NATIVE],
  ...COINS.map((c) => [c.contract.slice(COIN_PREFIX.length), c.contract] as const),
]);

/** Only one visitor at a time fetches something, and not more often than once a minute. */
export async function claim(key: string): Promise<boolean> {
  const now = new Date();
  const before = new Date(now.getTime() - RETRY_MS);
  const rows = await prisma.$queryRaw<unknown[]>`
    INSERT INTO "MarketData" ("key", "startedAt") VALUES (${key}, ${now})
    ON CONFLICT ("key") DO UPDATE SET "startedAt" = ${now} WHERE "MarketData"."startedAt" < ${before}
    RETURNING "key"`;
  return rows.length > 0;
}

export const save = (key: string, value: unknown) => {
  const data = value as Prisma.InputJsonValue;
  const now = new Date();
  return prisma.marketData.upsert({
    where: { key },
    create: { key, data, fetchedAt: now, startedAt: now },
    update: { data, fetchedAt: now },
  });
};

/** Read the list of addresses again when it is a day old. Null when the stored one is fine. */
async function refreshAddresses(isPatient: boolean): Promise<Addresses | null> {
  const { fetchedAt } =
    (await prisma.marketData.findUnique({
      where: { key: "addresses" },
      select: { fetchedAt: true },
    })) ?? {};
  if (!fetchedAt || fetchedAt.getTime() < Date.now() - ADDRESSES_FRESH_MS) {
    try {
      const list = await getJson<
        Array<{ id: string; platforms?: Record<string, string | null> | null }>
      >("/coins/list?include_platform=true", { timeout: 20_000, isPatient });
      const found: Addresses = { ethereum: {}, other: {} };
      for (const { id, platforms } of list) {
        for (const [platform, address] of Object.entries(platforms ?? {})) {
          if (!address) continue;
          const side = platform === "ethereum" ? found.ethereum : found.other;
          side[normalAddress(address)] ??= id;
        }
      }
      await save("addresses", found);
      return found;
    } catch (err) {
      if (!fetchedAt) throw err;
      logError("[market] Addresses failed:", err);
    }
  }
  return null;
}

/** Every contract address the service knows, on any network. */
export async function readAddresses(isPatient = false): Promise<Addresses> {
  const fresh = await refreshAddresses(isPatient);
  if (fresh) return fresh;
  const row = await prisma.marketData.findUniqueOrThrow({ where: { key: "addresses" } });
  return row.data as unknown as Addresses;
}

/** Case only carries meaning on networks that don't write addresses in hexadecimal. */
export const normalAddress = (address: string) =>
  /^0x/i.test(address) ? address.toLowerCase() : address;

/** The coins at some addresses outside Ethereum, with the key Folioheron stores each under. */
export async function keysAt(addresses: string[]) {
  const found = new Map<string, { id: string; contract: string }>();
  if (addresses.length === 0) return found;
  await refreshAddresses(false);
  // The whole list is over a megabyte, for a handful of coins.
  const rows = await prisma.$queryRaw<Array<{ address: string; id: string }>>`
    SELECT e."address", e."id" FROM "MarketData", jsonb_each_text("data"->'other') AS e("address", "id")
    WHERE "key" = 'addresses' AND e."address" = ANY(${addresses})`;
  const ids = rows.map((r) => r.id);
  const onEthereum = await prisma.$queryRaw<Array<{ address: string; id: string }>>`
    SELECT e."address", e."id" FROM "MarketData", jsonb_each_text("data"->'ethereum') AS e("address", "id")
    WHERE "key" = 'addresses' AND e."id" = ANY(${ids})`;
  const keys = new Map([
    ...onEthereum.map((r) => [r.id, r.address] as const),
    ...(await marketCoins()).map((c) => [c.id, c.contract] as const),
    ...OWN_KEYS,
  ]);
  for (const { address, id } of rows) {
    found.set(address, { id, contract: keys.get(id) ?? `${COIN_PREFIX}${id}` });
  }
  return found;
}

/** Give each quote the key Folioheron stores that coin under. */
async function withKeys(quotes: Quote[], known: MarketCoin[], isTop: boolean) {
  const isPatient = known.length === 0;
  const keys = new Map([...known.map((c) => [c.id, c.contract] as const), ...OWN_KEYS]);
  if (quotes.some((q) => !keys.has(q.id))) {
    const { ethereum } = await readAddresses(isPatient);
    const byId = new Map(Object.entries(ethereum).map(([address, id]) => [id, address]));
    for (const { id } of quotes) {
      if (!keys.has(id)) keys.set(id, byId.get(id) ?? `${COIN_PREFIX}${id}`);
    }
  }
  return quotes.map((q) => toCoin(q, keys.get(q.id)!, isTop));
}

/** One price in six is plenty for a line this small. Null without a whole week of them. */
function toTrend(quote: Quote): number[] | null {
  const prices = (quote.sparkline_in_7d?.price ?? []).filter(
    (p): p is number => typeof p === "number" && Number.isFinite(p) && p > 0
  );
  if (prices.length < TREND_HOURS * 0.9) return null;
  return Array.from({ length: TREND_POINTS }, (_, i) =>
    Number(prices[Math.round((i / (TREND_POINTS - 1)) * (prices.length - 1))].toPrecision(4))
  );
}

/** Keep the lines that came along with the prices. */
async function saveTrends(quotes: Quote[]) {
  const trends: MarketTrends = {};
  for (const quote of quotes) {
    const trend = toTrend(quote);
    if (trend) trends[quote.id] = trend;
  }
  if (Object.keys(trends).length > 0) await save("trends", trends);
}

/** The most each coin ever cost, by its id, and when that was. */
export type MarketHighs = Record<string, { high: number; at: string }>;
const HIGHS = "highs";

/** Keep the records that came along with the prices. */
async function saveHighs(quotes: Quote[]) {
  const highs: MarketHighs = {};
  for (const { id, ath, ath_date } of quotes) {
    const [high, at] = [amount(ath), new Date(ath_date ?? "")];
    if (high && !Number.isNaN(at.getTime())) highs[id] = { high, at: at.toISOString() };
  }
  if (Object.keys(highs).length > 0) await save(HIGHS, highs);
}

export async function readHighs(): Promise<MarketHighs> {
  const row = await prisma.marketData.findUnique({ where: { key: HIGHS } });
  return (row?.data ?? {}) as unknown as MarketHighs;
}

/** How many of each coin exist, also locked ones, and the most there will ever be, by its id. */
export type MarketSupplies = Record<string, { total: number | null; max: number | null }>;
const SUPPLIES = "supplies";

/** Keep the numbers of coins that came along with the prices. */
async function saveSupplies(quotes: Quote[]) {
  const supplies: MarketSupplies = {};
  for (const { id, total_supply, max_supply } of quotes) {
    const [total, max] = [amount(total_supply), amount(max_supply)];
    if (total || max) supplies[id] = { total, max };
  }
  if (Object.keys(supplies).length > 0) await save(SUPPLIES, supplies);
}

export async function readSupplies(): Promise<MarketSupplies> {
  const row = await prisma.marketData.findUnique({ where: { key: SUPPLIES } });
  return (row?.data ?? {}) as unknown as MarketSupplies;
}

export async function readTrends(): Promise<MarketTrends> {
  const row = await prisma.marketData.findUnique({ where: { key: "trends" } });
  return (row?.data ?? {}) as unknown as MarketTrends;
}

async function fetchTotals(): Promise<MarketTotals | null> {
  const { data } = await getJson<{
    data: {
      total_market_cap?: Record<string, number>;
      total_volume?: Record<string, number>;
      market_cap_percentage?: Record<string, number>;
      market_cap_change_percentage_24h_usd?: number;
      volume_change_percentage_24h_usd?: number;
      fear_and_greed_index?: { value?: number } | null;
    };
  }>("/global");
  const marketCap = amount(data.total_market_cap?.usd);
  if (!marketCap) return null;
  return {
    marketCap,
    marketCapChange24h: number(data.market_cap_change_percentage_24h_usd),
    volume24h: amount(data.total_volume?.usd),
    volumeChange24h: number(data.volume_change_percentage_24h_usd),
    bitcoin: number(data.market_cap_percentage?.btc),
    ethereum: number(data.market_cap_percentage?.eth),
    mood: number(data.fear_and_greed_index?.value),
  };
}

/** Fetch the totals and keep them. Null when that fails, as the page can do without. */
async function readTotals(): Promise<MarketTotals | null> {
  try {
    const totals = await fetchTotals();
    if (totals) await save("totals", totals);
    return totals;
  } catch (err) {
    logError("[market] Totals failed:", err);
    return null;
  }
}

async function fetchMarket(known: MarketCoin[]): Promise<MarketCoin[]> {
  const kept = await prisma.marketData.findMany({
    where: { key: { in: ["trends", HIGHS, SUPPLIES] } },
    select: { key: true, fetchedAt: true },
  });
  const trendsAt = kept.find((r) => r.key === "trends")?.fetchedAt;
  const withTrends = !trendsAt || trendsAt.getTime() < Date.now() - TRENDS_FRESH_MS;
  const pages = await Promise.all(
    Array.from({ length: PAGES }, (_, i) =>
      getJson<Quote[]>(
        `/coins/markets?${COLUMNS}&order=market_cap_desc&per_page=${PER_PAGE}&page=${i + 1}&sparkline=${withTrends}`,
        { timeout: withTrends ? 20_000 : 10_000, isPatient: known.length === 0 }
      )
    )
  );
  // A coin that changes places between two pages is on both.
  const top = [...new Map(pages.flat().map((q) => [q.id, q])).values()];
  const ids = new Set(top.map((q) => q.id));

  const picks = await prisma.marketPick.findMany({
    where: { coinId: { not: null, notIn: [...ids] } },
    distinct: ["coinId"],
    select: { coinId: true },
    orderBy: [{ user: { isDemo: "asc" } }, { createdAt: "desc" }],
    take: PER_PAGE,
  });
  const extra = picks.map((p) => p.coinId!);
  let others: MarketCoin[] = [];
  let extraQuotes: Quote[] = [];
  if (extra.length > 0) {
    try {
      extraQuotes = await fetchQuotes(extra, withTrends);
      others = await withKeys(extraQuotes, known, false);
    } catch (err) {
      logError("[market] Added coins failed:", err);
      others = known.filter((c) => extra.includes(c.id)).map((c) => ({ ...c, isTop: false }));
    }
  }
  if (withTrends) await saveTrends([...top, ...extraQuotes]);
  const isDue = (key: string) => withTrends || !kept.some((r) => r.key === key);
  if (isDue(HIGHS)) await saveHighs([...top, ...extraQuotes]);
  if (isDue(SUPPLIES)) await saveSupplies([...top, ...extraQuotes]);
  return [...(await withKeys(top, known, true)), ...others];
}

export const fetchQuotes = (ids: string[], withTrends = false) =>
  getJson<Quote[]>(
    `/coins/markets?${COLUMNS}&per_page=${PER_PAGE}&sparkline=${withTrends}&ids=${ids.map(encodeURIComponent).join(",")}`
  );

let memory: { market: Market | null; totalsAt: number; readAt: number } | undefined;

/** For tests, which empty the database between them. */
export const forgetMarket = () => void (memory = undefined);

/** The market as last fetched, without asking anyone. */
export async function readStored(): Promise<Market | null> {
  if (memory && Date.now() - memory.readAt < MEMORY_MS) return memory.market;
  const rows = await prisma.marketData.findMany({ where: { key: { in: ["coins", "totals"] } } });
  const row = rows.find((r) => r.key === "coins");
  const totalsRow = rows.find((r) => r.key === "totals");
  const totals = totalsRow?.data ?? null;
  const market =
    row?.data && row.fetchedAt
      ? {
          coins: row.data as unknown as MarketCoin[],
          totals: totals as unknown as MarketTotals | null,
          fetchedAt: row.fetchedAt.getTime(),
        }
      : null;
  const totalsAt = totalsRow?.fetchedAt?.getTime() ?? 0;
  if (market) memory = { market, totalsAt, readAt: Date.now() };
  return market;
}

/** The coins as last fetched, without asking anyone. Empty when nobody opened the page yet. */
export const marketCoins = async (): Promise<MarketCoin[]> => (await readStored())?.coins ?? [];

/**
 * Refresh the totals when they are missing or old. Never right after the coins: those take four
 * requests, and the service only answers about five a minute.
 */
async function withFreshTotals(stored: Market): Promise<Market> {
  const isOld = Date.now() - (memory?.totalsAt ?? 0) > FRESH_MS;
  const isTooSoon = stored.totals !== null && Date.now() - stored.fetchedAt < RETRY_MS;
  if (!isOld || isTooSoon || !(await claim("totals"))) return stored;
  const totals = await readTotals();
  if (!totals) return stored;
  memory = undefined;
  return { ...stored, totals };
}

/** For the scheduled job, which has a turn of its own for them. */
export async function refreshTotals(): Promise<void> {
  if (await claim("totals")) await readTotals();
  memory = undefined;
}

/**
 * The market, at most five minutes old while the service answers. When it doesn't, the last one
 * stays, and says how old it is.
 */
export async function getMarket(): Promise<Market> {
  const stored = await readStored();
  if (stored && Date.now() - stored.fetchedAt < FRESH_MS) return withFreshTotals(stored);

  if (await claim("coins")) {
    try {
      const coins = await fetchMarket(stored?.coins ?? []);
      await save("coins", coins);
      // The first time there is nothing to show yet. Later on they wait for the next visit.
      if (!stored?.totals && (await claim("totals"))) await readTotals();
      memory = undefined;
      return (await readStored())!;
    } catch (err) {
      logError("[market] Refresh failed:", err);
    }
  } else if (!stored) {
    // Someone else is fetching it for the first time.
    for (let i = 0; i < 140; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const market = await readStored();
      if (market) return market;
    }
  }
  if (stored) return stored;
  throw new ApiError(502, "The market can't be read just now. Try again in a minute.");
}

/** One coin outside the top, right away. The next refresh finds it by itself. */
export async function fetchCoin(id: string): Promise<MarketCoin | null> {
  const known = await marketCoins();
  const [coin] = await withKeys(await fetchQuotes([id]), known, false);
  if (!coin) return null;
  const row = await prisma.marketData.findUnique({ where: { key: "coins" } });
  if (row?.data) {
    const coins = (row.data as unknown as MarketCoin[]).filter((c) => c.id !== id);
    await prisma.marketData.update({
      where: { key: "coins" },
      data: { data: [...coins, coin] as unknown as Prisma.InputJsonValue },
    });
    memory = undefined;
  }
  return coin;
}
