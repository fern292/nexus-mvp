import { DOLLARS } from "@/lib/currency";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";

const FRESH_MS = 12 * 60 * 60 * 1000;
const FIRST_DAY = "2009-01-01";
/** How long to wait when the service says it gets too many questions, or is busy. */
const WAITS_MS = [1_500, 3_000];
/** Longer than any holiday. After that a rate says nothing about the day anymore. */
const MAX_GAP_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Central banks whose own daily rates count, as tax offices want those. */
const BANKS: Record<string, { key: string; name: string }> = {
  EUR: { key: "ecb", name: "European Central Bank" },
  GBP: { key: "boe", name: "Bank of England" },
  CAD: { key: "boc", name: "Bank of Canada" },
  AUD: { key: "rba", name: "Reserve Bank of Australia" },
  MXN: { key: "banxico", name: "Banco de México" },
  BRL: { key: "bcb", name: "Banco Central do Brasil" },
  COP: { key: "banrep", name: "Banco de la República" },
};

/** How much of a currency a dollar was, by day, the earliest first. */
type Days = Array<[day: string, rate: number]>;

export interface DailyRates {
  code: string;
  /** The central bank they are from. Null when they are an average of what several published. */
  bank: string | null;
  /** The rate of a day, or of the last day before it that had one. Null when nobody knows. */
  on: (day: string) => number | null;
}

// Frankfurter passes on what central banks publish, without a key.
const baseUrl = () => process.env.RATES_API_URL || "https://api.frankfurter.dev/v2";

async function fetchDays(code: string, bank?: string): Promise<Days> {
  const query = new URLSearchParams({ base: "USD", quotes: code, from: FIRST_DAY });
  if (bank) query.set("providers", bank);
  // All days at once. So the service never learns on which days someone bought or sold.
  const ask = () =>
    fetch(`${baseUrl()}/rates?${query}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  let res = await ask();
  for (const wait of WAITS_MS) {
    if (res.status !== 429 && res.status < 500) break;
    await new Promise((resolve) => setTimeout(resolve, wait));
    res = await ask();
  }
  if (!res.ok) throw new Error(`Exchange rate service answered HTTP ${res.status}`);
  const rows = (await res.json()) as Array<{ date: string; quote: string; rate: number }>;
  return rows
    .filter((r) => r.quote === code && r.rate > 0)
    .map((r): Days[number] => [r.date, r.rate])
    .sort(([a], [b]) => a.localeCompare(b));
}

/** Those of the central bank, and before it began to publish them an average of others. */
async function fetchAll(code: string): Promise<Days> {
  const bank = BANKS[code];
  const own = bank ? await fetchDays(code, bank.key) : [];
  if (bank && own.length === 0) throw new Error(`No rates from ${bank.name}`);
  const first = own[0]?.[0];
  // Most banks go back far enough, and then one question is all it takes.
  const isWhole = first && Date.parse(first) - Date.parse(FIRST_DAY) < MAX_GAP_DAYS * DAY_MS;
  const average = isWhole ? [] : await fetchDays(code);
  const all = [...average.filter(([day]) => !first || day < first), ...own];
  if (all.length === 0) throw new Error(`No daily rates for ${code}`);
  return all;
}

/** The last one on or before a day. */
function find(days: Days, day: string): number | null {
  let low = 0;
  let high = days.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (days[middle][0] <= day) low = middle + 1;
    else high = middle;
  }
  const found = days[low - 1];
  if (!found || Date.parse(day) - Date.parse(found[0]) > MAX_GAP_DAYS * DAY_MS) return null;
  return found[1];
}

/** What a dollar was in a currency on each day since 2009. Null when that can't be had now. */
export async function getDailyRates(code: string): Promise<DailyRates | null> {
  if (code === DOLLARS.code) return null;
  const key = `daily rates ${code}`;
  const row = await prisma.marketData.findUnique({ where: { key } });
  let days = (row?.data ?? null) as unknown as Days | null;
  if ((!days || Date.now() - (row?.fetchedAt?.getTime() ?? 0) > FRESH_MS) && (await claim(key))) {
    try {
      days = await fetchAll(code);
      await save(key, days);
    } catch (err) {
      logError("[daily rates] Refresh failed:", err);
    }
  }
  if (!days) return null;
  const known = days;
  return { code, bank: BANKS[code]?.name ?? null, on: (day) => find(known, day) };
}
