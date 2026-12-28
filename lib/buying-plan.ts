import { DAY_MS } from "@/lib/history";

/** How often to buy, and how it is said. */
export const EVERY = { week: "every week", "two-weeks": "every two weeks", month: "every month" };
export type Every = keyof typeof EVERY;
export const isEvery = (value: unknown): value is Every =>
  typeof value === "string" && Object.hasOwn(EVERY, value);

export const YEARS = [1, 2, 3, 5];

/** The time of the purchase with this number, counted from the first one, which is 0. */
export function timeOf(start: Date, every: Every, number: number): Date {
  if (every !== "month") {
    return new Date(start.getTime() + number * (every === "week" ? 7 : 14) * DAY_MS);
  }
  const time = new Date(start);
  time.setUTCDate(1);
  time.setUTCMonth(time.getUTCMonth() + number);
  // January 31 is followed by the last day of February, and then by March 31.
  const lastDay = new Date(Date.UTC(time.getUTCFullYear(), time.getUTCMonth() + 1, 0)).getUTCDate();
  time.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  return time;
}

/** The first time of a plan that is still to come. */
export function nextTime(start: Date, every: Every, now: Date): Date {
  for (let number = 0; ; number++) {
    const time = timeOf(start, every, number);
    if (time > now) return time;
  }
}

const dayOf = (time: Date) => time.toISOString().slice(0, 10);

/** The days someone would have bought on, from so many years ago until today. */
export function buyingDays(years: number, every: Every, now = new Date()): string[] {
  const start = new Date(`${dayOf(now)}T00:00:00Z`);
  start.setUTCFullYear(start.getUTCFullYear() - years);
  const days: string[] = [];
  for (let number = 0; ; number++) {
    const time = timeOf(start, every, number);
    if (time > now) return days;
    days.push(dayOf(time));
  }
}

export interface PlanResult {
  /** The first day with a price. */
  since: string;
  times: number;
  paidUsd: number;
  worthUsd: number;
  /** What the same dollars would be worth now, all spent on the first day. */
  onceUsd: number;
  points: Array<{ at: string; paidUsd: number; worthUsd: number }>;
}

/** What buying for `usd` on each of these days would have made. Null when no price is known. */
export function followPlan(
  days: string[],
  usd: number,
  priceOn: (day: string) => number | undefined,
  now: { day: string; usd: number }
): PlanResult | null {
  let amount = 0;
  let paidUsd = 0;
  const points: PlanResult["points"] = [];
  let first: { day: string; price: number } | undefined;
  for (const day of days) {
    // A coin that is younger than the plan is bought from the day it had a price.
    const price = priceOn(day) ?? (day === now.day ? now.usd : undefined);
    if (price === undefined) continue;
    first ??= { day, price };
    amount += usd / price;
    paidUsd += usd;
    points.push({ at: day, paidUsd, worthUsd: amount * price });
  }
  if (!first) return null;
  const worthUsd = amount * now.usd;
  if (points.at(-1)!.at === now.day) points.pop();
  points.push({ at: now.day, paidUsd, worthUsd });
  return {
    since: first.day,
    times: paidUsd / usd,
    paidUsd,
    worthUsd,
    onceUsd: (paidUsd / first.price) * now.usd,
    points,
  };
}
