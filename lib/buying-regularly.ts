import { type Every, isEvery, type PlanResult } from "@/lib/buying-plan";
import { readMoney } from "@/lib/had-bought";

/** "What if I had bought every month?", for everyone. The page with the reminders needs an account. */
export const BUYING_REGULARLY = "/market/buying-regularly";
export const PAST_YEARS = [1, 3, 5, 10];

export interface Regularly {
  coin: string;
  /** How much each time. */
  amount: number;
  code: string;
  every: Every;
  years: number;
}

export const regularQuestion = (coin: string) => `${BUYING_REGULARLY}/${encodeURIComponent(coin)}`;

/** An address that opens the same question again. */
export const regularPath = ({ coin, amount, code, every, years }: Regularly) =>
  `${regularQuestion(coin)}?${new URLSearchParams({ amount: String(amount), currency: code, every, years: String(years) })}`;

/** What such an address asks. Whatever is missing or wrong in it is left out. */
export function readRegularly(
  query: Record<string, string | string[] | undefined>
): Partial<Omit<Regularly, "coin">> {
  const years = PAST_YEARS.find((n) => String(n) === query.years);
  return {
    ...readMoney(query),
    ...(isEvery(query.every) && { every: query.every }),
    ...(years && { years }),
  };
}

/** Where the prices for it come from. How much was bought makes no difference to them. */
export const regularKey = ({ coin, code, every, years }: Omit<Regularly, "amount">) =>
  `/api/market/coins/${encodeURIComponent(coin)}/regular?${new URLSearchParams({ every, years: String(years), currency: code })}`;

/** The same plan with so many times the money. */
export const timesAsMuch = (result: PlanResult, factor: number): PlanResult => ({
  ...result,
  paid: result.paid * factor,
  worth: result.worth * factor,
  once: result.once * factor,
  points: result.points.map(({ at, paid, worth }) => ({
    at,
    paid: paid * factor,
    worth: worth * factor,
  })),
});
