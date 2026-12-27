const baseUrl = () => process.env.INDEX_API_URL || "https://fred.stlouisfed.org";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Shares aren't traded in weekends and on holidays. Longer than this without a price is a gap. */
const MAX_CLOSED_DAYS = 7;

export interface IndexPrices {
  now: number;
  /** What it closed at on a day, or on the last day before it that shares were traded. */
  on: (day: string) => number | null;
}

/** Read the table of the Federal Reserve Bank of St. Louis: a day and a number on each line. */
export function readIndex(csv: string): IndexPrices | null {
  const closes = new Map<string, number>();
  for (const line of csv.split(/\r?\n/)) {
    const [day, text] = line.split(",");
    const close = Number(text);
    // Holidays are in there without a number.
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && text && close > 0) closes.set(day, close);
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

/** The S&P 500 at the end of each day, for the last ten years. */
export async function getSp500(): Promise<IndexPrices> {
  const res = await fetch(`${baseUrl()}/graph/fredgraph.csv?id=SP500`, {
    next: { revalidate: 6 * 60 * 60 },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`The index service answered HTTP ${res.status}`);
  const index = readIndex(await res.text());
  if (!index) throw new Error("The index service sent no numbers");
  return index;
}
