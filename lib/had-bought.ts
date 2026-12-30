import { CURRENCIES } from "@/lib/currency";

export const HAD_BOUGHT = "/market/what-if";

export const FIRST_DAY = "2009-01-03"; // Bitcoin's first block
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_AMOUNT = 1e12;
const MAX_POINTS = 60;

/** Coins that people ask this about, to go on with after the first answer. */
export const ASKED_COINS = [
  { id: "bitcoin", name: "Bitcoin" },
  { id: "ethereum", name: "Ethereum" },
  { id: "solana", name: "Solana" },
  { id: "ripple", name: "XRP" },
  { id: "dogecoin", name: "Dogecoin" },
  { id: "cardano", name: "Cardano" },
];

/** How much of a coin was bought, and when. */
export interface Bought {
  coin: string;
  amount: number;
  code: string;
  /** Such as 2021-01-31. */
  day: string;
}

export const isAmount = (amount: number) => amount > 0 && amount <= MAX_AMOUNT;

/** A day that was there, and on which there was something to buy. */
export function isPastDay(text: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text < FIRST_DAY || text > today) return false;
  const at = new Date(`${text}T00:00:00Z`);
  // February 30 would become March 2.
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === text;
}

/** The same day so many years earlier. */
export function yearsBefore(day: string, years: number): string {
  const at = new Date(`${day}T00:00:00Z`);
  const month = at.getUTCMonth();
  at.setUTCFullYear(at.getUTCFullYear() - years);
  // February 29 isn't there in most years.
  if (at.getUTCMonth() !== month) at.setUTCDate(0);
  return at.toISOString().slice(0, 10);
}

export const coinQuestion = (coin: string) => `${HAD_BOUGHT}/${encodeURIComponent(coin)}`;

/** An address that opens the same question again. */
export const questionPath = ({ coin, amount, code, day }: Bought) =>
  `${coinQuestion(coin)}?${new URLSearchParams({ amount: String(amount), currency: code, day })}`;

type Query = Record<string, string | string[] | undefined>;

/** The amount and currency in such an address. Whatever is missing or wrong in it is left out. */
export function readMoney({ amount, currency }: Query): { amount?: number; code?: string } {
  const number = typeof amount === "string" && /^[\d.]+$/.test(amount) ? Number(amount) : NaN;
  const code = CURRENCIES.find((c) => c === currency);
  return { ...(isAmount(number) && { amount: number }), ...(code && { code }) };
}

export function readQuestion(query: Query, today: string): Partial<Omit<Bought, "coin">> {
  const { day } = query;
  return {
    ...readMoney(query),
    ...(typeof day === "string" && isPastDay(day, today) && { day }),
  };
}

/** Some of the days from one to another, evenly apart, with the first one but not the last. */
export function daysBetween(from: string, to: string): string[] {
  const start = Date.parse(from);
  const count = Math.round((Date.parse(to) - start) / DAY_MS);
  const step = Math.max(1, Math.ceil(count / MAX_POINTS));
  return Array.from({ length: Math.ceil(count / step) }, (_, i) =>
    new Date(start + i * step * DAY_MS).toISOString().slice(0, 10)
  );
}

/** What a coin cost at a time, in dollars, and how much of the currency a dollar was then. */
export interface Quote {
  day: string;
  usd: number;
  perUsd: number;
}

export interface Since {
  /** On the day that was asked for, or on the first one after it with a price. */
  then: Quote;
  now: Quote;
  /** Some of the days since, the earliest first. */
  between: Quote[];
}

/** What buying for an amount of a currency would have come to, all in that currency. */
export function followPurchase({ then, now, between }: Since, amount: number) {
  const coins = amount / (then.usd * then.perUsd);
  const worthAt = ({ usd, perUsd }: Quote) => coins * usd * perUsd;
  const worth = worthAt(now);
  return {
    coins,
    each: then.usd * then.perUsd,
    worth,
    gain: worth - amount,
    percent: (worth / amount - 1) * 100,
    points: [...between, now].map((quote) => ({ at: quote.day, worth: worthAt(quote) })),
  };
}
