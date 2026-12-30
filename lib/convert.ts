import { CURRENCIES, type Currency } from "@/lib/currency";
import { digitsOf } from "@/lib/format";

export const CONVERTER = "/market/convert";

/** What the converter's list of pages has for search engines, and links to from each of them. */
export const COMMON_CURRENCIES = ["USD", "EUR", "GBP", "MXN", "BRL", "CAD"];
export const COMMON_COINS = 10;

/**
 * Where one coin is converted to one currency, such as /market/convert/bitcoin-to-eur. With a day it
 * is at the price of that day.
 */
export const pairPath = (coin: string, code: string, day?: string | null) =>
  `${CONVERTER}/${encodeURIComponent(`${coin}-to-${code.toLowerCase()}`)}${day ? `?day=${day}` : ""}`;

/** The coin and the currency in such an address. Null when it isn't one. */
export function readPair(pair: string): { coin: string; code: string } | null {
  const [, coin, end] = pair.match(/^(.{1,100})-to-([a-z]{3})$/) ?? [];
  const code = CURRENCIES.find((c) => c === end?.toUpperCase());
  return coin && code ? { coin, code } : null;
}

const plain = (value: number, options: Intl.NumberFormatOptions) =>
  value.toLocaleString("en-US", { useGrouping: false, ...options });

/** An amount of a coin as it goes in a field, where it can be changed. */
export const coinText = (value: number) =>
  plain(value, value >= 1 ? { maximumFractionDigits: 6 } : { maximumSignificantDigits: 6 });

/** The same for money, with the cents that currency has. */
export function moneyText(value: number, code: string): string {
  const digits = digitsOf(code);
  return value >= 1
    ? plain(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
    : plain(value, { maximumSignificantDigits: 4 });
}

export const COIN_AMOUNTS = [0.01, 0.1, 0.5, 1, 5, 10, 100];

/** Round amounts of money, about as large in every currency: $10, but 10,000 pesos of Colombia. */
export function moneyAmounts({ perUsd }: Currency): number[] {
  const scale = 10 ** Math.max(0, Math.round(Math.log10(perUsd)));
  return [10, 20, 50, 100, 500, 1_000, 10_000].map((n) => n * scale);
}
