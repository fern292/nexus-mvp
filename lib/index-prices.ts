import { fetchKept } from "@/lib/fetch-kept";

const baseUrl = () => process.env.INDEX_API_URL || "https://api.stlouisfed.org";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Shares aren't traded in weekends and on holidays. Longer than this without a price is a gap. */
const MAX_CLOSED_DAYS = 7;

export interface IndexPrices {
  now: number;
  /** What it closed at on a day, or on the last day before it that shares were traded. */
  on: (day: string) => number | null;
}

interface Observation {
  date: string;
  value: string;
}

/** Read what the Federal Reserve Bank of St. Louis says an index was at the end of each day. */
export function readIndex(observations: Observation[]): IndexPrices | null {
  const closes = new Map<string, number>();
  for (const { date, value } of observations) {
    // Holidays are in there with a dot for a number.
    if (Number(value) > 0) closes.set(date, Number(value));
  }
  const last = [...closes.keys()].sort().at(-1);
  if (!last) return null;
  const now = closes.get(last)!;
  return {
    now,
    on: (day) => {
      if (day >= last) return now;
      for (let back = 0; back <= MAX_CLOSED_DAYS; back++) {
        const date = new Date(Date.parse(day) - back * DAY_MS).toISOString().slice(0, 10);
        const close = closes.get(date);
        if (close !== undefined) return close;
      }
      return null;
    },
  };
}

async function askFor(series: string): Promise<Observation[]> {
  const params = new URLSearchParams({
    series_id: series,
    file_type: "json",
    api_key: process.env.FRED_API_KEY ?? "",
  });
  const url = `${baseUrl()}/fred/series/observations?${params}`;
  const res = await fetchKept(url, 6 * 60 * 60, {}, 20_000);
  if (!res.ok) throw new Error(`The index service answered HTTP ${res.status}`);
  return (await res.json()).observations ?? [];
}

/** The S&P 500 at the end of each day, for the last ten years. Needs a key, see `sp500Enabled`. */
export async function getSp500(): Promise<IndexPrices> {
  const index = readIndex(await askFor("SP500"));
  if (!index) throw new Error("The index service sent no numbers");
  return index;
}

export interface ShopPrices extends IndexPrices {
  /** The last month there is a number for, as its first day. */
  month: string;
}

/** Read what a month's shopping cost. The number of a month stands for all its days. */
export function readShopPrices(observations: Observation[]): ShopPrices | null {
  // A month can be missing: nobody counted in October 2025, as the government was closed.
  const months = observations
    .filter(({ value }) => Number(value) > 0)
    .map(({ date, value }) => ({ date, value: Number(value) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const last = months.at(-1);
  if (!last) return null;
  return {
    now: last.value,
    month: last.date,
    on: (day) => months.findLast(({ date }) => date <= day)?.value ?? null,
  };
}

/** What Americans pay for what they usually buy, each month. Needs the same key. */
export async function getShopPrices(): Promise<ShopPrices> {
  const prices = readShopPrices(await askFor("CPIAUCNS"));
  if (!prices) throw new Error("The index service sent no numbers");
  return prices;
}
