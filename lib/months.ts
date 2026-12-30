/** Where anyone sees how each month went for Bitcoin. */
export const MONTHS = "/market/bitcoin-months";

/** The first month there are prices for from its first day to its last. */
export const FIRST_MONTH = "2013-05";

/** What the price did in a month, in percent. */
export interface MonthChange {
  /** Written as 2026-03. */
  month: string;
  percent: number;
}

export interface MonthsAnswer {
  /** Months that are over, the oldest first. */
  past: MonthChange[];
  /** The one that isn't over. Null when today's price couldn't be read. */
  now: MonthChange | null;
  /** When that price was read. */
  at: number;
}

export interface YearRow {
  year: string;
  /** From January to December. Null for a month without a price, or still to come. */
  months: (number | null)[];
  /** All months of it that there are, taken together, in percent. */
  total: number;
  /** Whether it has twelve months, and all are over. */
  isWhole: boolean;
}

export interface CalendarMonth {
  /** From 0, January. */
  month: number;
  up: number;
  count: number;
  /** As many years were better than this as were worse, in percent. */
  middle: number;
}

export function nextMonth(month: string): string {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 7);
}

/** The months from one to another, with both of them. */
export function monthsBetween(first: string, last: string): string[] {
  const months = [];
  for (let month = first; month <= last; month = nextMonth(month)) months.push(month);
  return months;
}

/** Gains follow on each other, so they are multiplied: +50% and then -50% leaves 25% less. */
export const together = (percents: number[]) =>
  (percents.reduce((left, percent) => left * (1 + percent / 100), 1) - 1) * 100;

/** The years with their months, the newest first. */
export function byYear({ past, now }: Pick<MonthsAnswer, "past" | "now">): YearRow[] {
  const years = new Map<string, (number | null)[]>();
  for (const { month, percent } of now ? [...past, now] : past) {
    const [year, number] = month.split("-");
    if (!years.has(year)) years.set(year, Array(12).fill(null));
    years.get(year)![Number(number) - 1] = percent;
  }
  return [...years]
    .map(([year, months]) => ({
      year,
      months,
      total: together(months.filter((m) => m !== null)),
      isWhole: months.every((m) => m !== null) && now?.month.slice(0, 4) !== year,
    }))
    .reverse();
}

/** How each month of the calendar went in all the years. Only counts months that are over. */
export function byCalendar(past: MonthChange[]): CalendarMonth[] {
  return Array.from({ length: 12 }, (_, month) => {
    const all = past
      .filter((m) => Number(m.month.slice(5)) === month + 1)
      .map((m) => m.percent)
      .sort((a, b) => a - b);
    const half = Math.floor(all.length / 2);
    const middle = all.length % 2 ? all[half] : (all[half - 1] + all[half]) / 2;
    return { month, up: all.filter((p) => p > 0).length, count: all.length, middle };
  }).filter((m) => m.count > 0);
}
