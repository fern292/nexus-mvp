import { isAmount, readMoney } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";

export const LOAN = "/market/loan";
/** Where someone saves a loan to be warned about it. */
export const LOAN_WATCH = "/portfolio/loans";

/** Money borrowed against coins, all in one currency. */
export interface Loan {
  /** What was borrowed. */
  amount: number;
  /** How many coins were put up for it, and what one costs. */
  coins: number;
  price: number;
  /** The lender sells once the loan is this many percent of what the coins are worth. */
  limit: number;
}

export interface AskedLoan extends Loan {
  code: string;
}

/** Many lenders sell at about this level, for large coins. */
export const USUAL_LIMIT = 80;

/** Falls of the price shown under the answer, in percent. The last is about what Bitcoin lost in 2022. */
export const FALLS = [10, 25, 50, 77];

/** What someone may want to be safe from, in percent. */
export const SAFE_FROM = 50;

export const isLimit = (percent: number) => percent > 0 && percent <= 100;

/** At which price the lender sells, and how far away that is. */
export function workOutLoan({ amount, coins, price, limit }: Loan) {
  const soldAt = (amount / coins / limit) * 100;
  return {
    /** The loan as a share of what the coins are worth, in percent. */
    level: (amount / (coins * price)) * 100,
    soldAt,
    /** How much the price can fall until then, in percent. Nothing is left at 0 or less. */
    room: (1 - soldAt / price) * 100,
    /** The largest loan that would get through the price falling by half. */
    safeLoan: coins * price * (1 - SAFE_FROM / 100) * (limit / 100),
  };
}

/** The same loan after the price fell by so many percent. */
export function afterFall(loan: Loan, fall: number) {
  const price = loan.price * (1 - fall / 100);
  const { level, room } = workOutLoan({ ...loan, price });
  return { price, level, isSold: room <= 0 };
}

/** An address that opens the same calculation again. */
export function loanPath({ amount, code, coins, price, limit }: Partial<AskedLoan>) {
  const query = new URLSearchParams();
  const put = (name: string, value: number | undefined) =>
    value !== undefined && query.set(name, plainNumber(value));
  put("amount", amount);
  if (code) query.set("currency", code);
  put("coins", coins);
  put("price", price);
  put("limit", limit);
  return `${LOAN}?${query}`;
}

/** What such an address asks. Whatever is missing or wrong in it is left out. */
export function readLoan(query: Record<string, string | string[] | undefined>): Partial<AskedLoan> {
  const read = (name: string, isRight: (value: number) => boolean) => {
    const text = query[name];
    const value = typeof text === "string" && /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
    return isRight(value) ? { [name]: value } : {};
  };
  return {
    ...readMoney(query),
    ...read("coins", isAmount),
    ...read("price", isAmount),
    ...read("limit", isLimit),
  };
}

/** When to warn: once the price can fall no more than this until the lender sells, in percent. */
export const WARN_AT = [10, 20, 30, 40, 50];
export const USUAL_WARN_AT = 30;

export interface SavedLoan {
  id: string;
  contract: string;
  name: string;
  symbol: string;
  coins: number;
  /** What is owed, in dollars. */
  amount: number;
  limit: number;
  warnAt: number;
  /** What one coin costs now, when that is known. */
  priceUsd: number | null;
}

/** How far the price has to recover before a new fall warns again, in percent. */
const RECOVERED = 5;

/** What there is to tell about a loan: 0 nothing, 1 that it is close, 2 that the lender can sell. */
export function stageOf(room: number, warnAt: number, before: number): number {
  if (room <= 0 || (before === 2 && room < RECOVERED)) return 2;
  if (room <= warnAt || (before > 0 && room < warnAt + RECOVERED)) return 1;
  return 0;
}
