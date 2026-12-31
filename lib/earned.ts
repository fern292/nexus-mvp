import type { NamedCoin } from "@/lib/coin-names";

export const EARNED = "/portfolio/earned";
/** How many months the picture shows. */
export const EARNED_MONTHS = 12;

export interface CameIn {
  coin: NamedCoin;
  day: string;
  amount: number;
  /** What it was worth that day. */
  usd: number;
}

export interface EarnedCoin {
  coin: NamedCoin;
  amount: number;
  times: number;
  thenUsd: number;
  /** Null without a price. */
  nowUsd: number | null;
}

export interface Earned {
  /** By coin, the one that brought in the most first. */
  coins: EarnedCoin[];
  /** Worth on the days it came in. */
  thenUsd: number;
  /** The same coins now. Those without a price count for what they were worth then. */
  nowUsd: number;
  /** The last months, also those with nothing, the first one first. */
  months: Array<{ month: string; usd: number }>;
  /** All of the years before and including these months, the latest first. */
  years: Array<{ year: number; usd: number }>;
  since: string | null;
}

/** The last so many months up to a day, written as 2026-03. */
export function monthsUntil(today: string, count: number): string[] {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7)
  );
}

/** Everything that came in as a reward, by month, by year and by coin. */
export function addUpEarned(
  rewards: CameIn[],
  priceOf: (contract: string) => number | null,
  today: string
): Earned {
  const coins = new Map<string, EarnedCoin>();
  const months = new Map(monthsUntil(today, EARNED_MONTHS).map((month) => [month, 0]));
  const years = new Map<number, number>();
  for (const { coin, day, amount, usd } of rewards) {
    const sum = coins.get(coin.contract) ?? {
      ...{ coin, amount: 0, times: 0, thenUsd: 0, nowUsd: null },
    };
    sum.amount += amount;
    sum.times++;
    sum.thenUsd += usd;
    coins.set(coin.contract, sum);
    const month = day.slice(0, 7);
    if (months.has(month)) months.set(month, months.get(month)! + usd);
    const year = Number(day.slice(0, 4));
    years.set(year, (years.get(year) ?? 0) + usd);
  }
  const all = [...coins.values()].map((sum) => {
    const price = priceOf(sum.coin.contract);
    return { ...sum, nowUsd: price === null ? null : price * sum.amount };
  });
  return {
    coins: all.sort((a, b) => b.thenUsd - a.thenUsd),
    thenUsd: all.reduce((total, c) => total + c.thenUsd, 0),
    nowUsd: all.reduce((total, c) => total + (c.nowUsd ?? c.thenUsd), 0),
    months: [...months].map(([month, usd]) => ({ month, usd })),
    years: [...years].map(([year, usd]) => ({ year, usd })).sort((a, b) => b.year - a.year),
    since: rewards.map((r) => r.day).sort()[0] ?? null,
  };
}
