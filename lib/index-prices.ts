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

/** The S&P 500 at the end of each day, for the last ten years. Needs a key, see `sp500Enabled`. */
export async function getSp500(): Promise<IndexPrices> {
  const params = new URLSearchParams({
    series_id: "SP500",
    file_type: "json",
    api_key: process.env.FRED_API_KEY ?? "",
  });
  const res = await fetch(`${baseUrl()}/fred/series/observations?${params}`, {
    next: { revalidate: 6 * 60 * 60 },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`The index service answered HTTP ${res.status}`);
  const index = readIndex((await res.json()).observations ?? []);
  if (!index) throw new Error("The index service sent no numbers");
  return index;
}
