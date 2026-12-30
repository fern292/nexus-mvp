import { ApiError } from "@/lib/api-error";
import { BUMP_DAYS, type BumpsAnswer, measureBumps, YARDSTICK } from "@/lib/bumps";
import { buyingDays, type Every, followPlan, type PlanResult } from "@/lib/buying-plan";
import { DOLLARS } from "@/lib/currency";
import { getDailyRates } from "@/lib/daily-rates";
import { listRates } from "@/lib/exchange-rates";
import { daysBetween, type Since } from "@/lib/had-bought";
import { logError } from "@/lib/log";
import { type ListedCoin, priceKey } from "@/lib/market";
import { daysBefore } from "@/lib/price-moves";
import { getDailyPrices, getPricesOn } from "@/lib/prices";
import { COIN_PREFIX } from "@/lib/tokens";

/** What a coin cost on a day, and what the currency was worth then. */
export interface DayPrice {
  /** Around noon, universal time. Null when nobody knows. */
  usd: number | null;
  /** How much of the currency a dollar was that day. Null when nobody knows. */
  perUsd: number | null;
  /** The central bank that rate is from, if it is from one. */
  bank: string | null;
}

/** The same for a coin by its price key, in dollars or another currency. */
export async function readDayPrice(key: string, day: string, code: string): Promise<DayPrice> {
  const [usd, rates] = await Promise.all([
    getPricesOn([key], new Date(day))
      .then((prices) => prices.get(key) ?? null)
      .catch((err) => {
        logError("[prices] Past price failed:", err);
        return null;
      }),
    getDailyRates(code),
  ]);
  if (code === DOLLARS.code) return { usd, perUsd: 1, bank: null };
  return { usd, perUsd: rates?.on(day) ?? null, bank: rates?.bank ?? null };
}

const readPastPrices = (coin: ListedCoin, days: string[]) =>
  getDailyPrices(priceKey(coin), days).catch((err) => {
    logError("[prices] Past prices failed:", err);
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  });

export interface SinceAnswer {
  coin: Pick<ListedCoin, "id" | "contract" | "name" | "symbol">;
  since: Since | null;
  /** What isn't known when there is no answer. */
  missing: "price" | "rate" | null;
}

/** What a coin cost on a day, what it costs now, and in between, with the exchange rates. */
export async function readSince(coin: ListedCoin, day: string, code: string): Promise<SinceAnswer> {
  const { id, contract, name, symbol } = coin;
  const nothing = (missing: "price" | "rate") => ({
    coin: { id, contract, name, symbol },
    since: null,
    missing,
  });
  const today = new Date().toISOString().slice(0, 10);
  const isDollars = code === DOLLARS.code;
  const [prices, daily, rates] = await Promise.all([
    // Any day will do to get all of those around it, and one of each stretch is in here.
    readPastPrices(coin, [...daysBetween(day, today), today]),
    getDailyRates(code),
    listRates(),
  ]);
  const usdNow = coin.price;
  if (usdNow === null || !(usdNow > 0)) return nothing("price");
  const perUsdNow = isDollars ? 1 : rates[code];
  if (!perUsdNow) return nothing("rate");
  const now = { day: today, usd: usdNow, perUsd: perUsdNow };
  if (day >= today) {
    return { ...nothing("price"), since: { then: now, now, between: [] }, missing: null };
  }

  // A coin that is younger is bought on the first day it had a price.
  const first = [...prices.keys()].filter((d) => d >= day && d < today).sort()[0];
  if (!first) return nothing("price");
  const quote = (on: string) => {
    const usd = prices.get(on);
    const perUsd = isDollars ? 1 : daily?.on(on);
    return usd && perUsd ? { day: on, usd, perUsd } : null;
  };
  const then = quote(first);
  if (!then) return nothing("rate");
  const between = daysBetween(first, today).flatMap((on) => quote(on) ?? []);
  return { ...nothing("price"), since: { then, now, between }, missing: null };
}

export interface RegularAnswer extends Pick<SinceAnswer, "coin" | "missing"> {
  /** For one of the currency each time, all in that currency. */
  result: PlanResult | null;
}

/** What buying a coin again and again would have made, at the exchange rate of each day. */
export async function readRegular(
  { id, contract, name, symbol, ...coin }: ListedCoin,
  { every, years, code }: { every: Every; years: number; code: string }
): Promise<RegularAnswer> {
  const about = { coin: { id, contract, name, symbol }, result: null };
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const days = buyingDays(years, every, now);
  const isDollars = code === DOLLARS.code;
  const [prices, daily, rates] = await Promise.all([
    readPastPrices({ id, contract, name, symbol, ...coin }, days),
    getDailyRates(code),
    listRates(),
  ]);
  if (!coin.price || !days.some((day) => prices.has(day))) return { ...about, missing: "price" };
  const perUsdNow = isDollars ? 1 : rates[code];
  if (!perUsdNow || (!isDollars && !daily)) return { ...about, missing: "rate" };
  const priceOn = (day: string) => {
    const usd = prices.get(day);
    const perUsd = isDollars ? 1 : daily?.on(day);
    return usd && perUsd ? usd * perUsd : undefined;
  };
  const result = followPlan(days, 1, priceOn, { day: today, price: coin.price * perUsdNow });
  return { ...about, result, missing: result ? null : "rate" };
}

/** How much a coin moved from day to day over the last year, next to Bitcoin. */
export async function readBumps(coin: ListedCoin): Promise<BumpsAnswer> {
  const { id, contract, name, symbol } = coin;
  const days = daysBefore(BUMP_DAYS + 1);
  const [own, bitcoin] = await Promise.all([
    readPastPrices(coin, days),
    id === YARDSTICK
      ? null
      : getDailyPrices(`${COIN_PREFIX}${YARDSTICK}`, days).catch((err) => {
          // The coin itself is worth showing without it.
          logError("[prices] Past prices of Bitcoin failed:", err);
          return null;
        }),
  ]);
  return {
    coin: { id, contract, name, symbol },
    own: measureBumps(days, own),
    bitcoin: bitcoin && measureBumps(days, bitcoin),
  };
}
