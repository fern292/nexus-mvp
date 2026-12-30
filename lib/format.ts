import { DOLLARS } from "@/lib/currency";

/** A raw on-chain balance (integer string) as a number of tokens. */
export function toAmount(balance: string, decimals: number): number {
  if (!/^\d+$/.test(balance)) return 0;
  const padded = balance.padStart(decimals + 1, "0");
  const split = padded.length - decimals;
  return Number(`${padded.slice(0, split)}.${padded.slice(split) || "0"}`);
}

export function formatAmount(amount: number): string {
  if (amount === 0) return "0";
  if (amount >= 1_000_000) {
    return amount.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
  }
  if (amount >= 1) return amount.toLocaleString("en-US", { maximumFractionDigits: 4 });
  if (amount < 0.000001) return "<0.000001";
  return amount.toLocaleString("en-US", { maximumSignificantDigits: 4 });
}

export function formatBalance(balance: string, decimals: number): string {
  return formatAmount(toAmount(balance, decimals));
}

/** Yen and pesos of some countries have no cents. */
export const digitsOf = (code: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: code }).resolvedOptions()
    .maximumFractionDigits ?? 2;

/**
 * An amount of dollars, in dollars or in what someone asked for. Below ten cents it keeps four
 * significant digits, so small prices don't read as $0.00.
 */
export function formatUsd(value: number | null | undefined, currency = DOLLARS): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const amount = value * currency.perUsd;
  const abs = Math.abs(amount);
  const digits = digitsOf(currency.code);
  const isSmall = abs > 0 && abs < (digits === 0 ? 10 : 0.1);
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: currency.code,
    minimumFractionDigits: digits,
    ...(isSmall ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: digits }),
  });
}

/** Large amounts of dollars, short enough for a column: $992.8B. */
export function formatUsdShort(
  value: number | null | undefined,
  locale = "en-US",
  currency = DOLLARS
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const amount = value * currency.perUsd;
  if (Math.abs(amount) < 10_000) return formatUsd(value, currency);
  const style = {
    style: "currency",
    currency: currency.code,
    notation: "compact",
    // Left open, a browser writes $5B where the server writes $5.00B.
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  } as const;
  if (locale === "en-US") return amount.toLocaleString(locale, style);
  // Amounts look the same in every language, so that a page doesn't mix "$5.00" with "5,00 $".
  // Only the word for a million or a billion is its own.
  const parts = new Intl.NumberFormat(locale, style).formatToParts(Math.abs(amount));
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const symbol = new Intl.NumberFormat("en-US", style)
    .formatToParts(1)
    .find((p) => p.type === "currency")?.value;
  const cents = part("fraction");
  const number = `${part("integer")}${cents && `.${cents}`}`;
  return `${amount < 0 ? "-" : ""}${symbol}${number}\u00a0${part("compact")}`.trimEnd();
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 100) / 100;
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(2)}%`;
}

export function formatAddress(address: string): string {
  return address.length > 12 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address;
}

export function formatRelativeTime(date: string | Date, now: number = Date.now()): string {
  const seconds = Math.floor((now - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/** An amount in dollars that says which way it went. */
export function formatGain(value: number, currency = DOLLARS): string {
  // Less than half a cent is mostly what adding up leaves behind.
  if (Math.abs(value) < 0.005) return formatUsd(0, currency);
  return `${value > 0 ? "+" : ""}${formatUsd(value, currency)}`;
}

/** A day such as 2026-03-14, as Mar 14, 2026. */
export const formatDay = (day: string, locale = "en-US") =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** The day it is somewhere at a moment, by the clock of this device, as a date field wants it. */
export function localDay(at: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
}

/** Tomorrow where the visitor is, as 2026-03-14. */
export function tomorrow(): string {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  return localDay(day);
}
