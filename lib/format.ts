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

/** Dollars. Below ten cents it keeps four significant digits, so small prices don't read as $0.00. */
export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs > 0 && abs < 0.1) {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumSignificantDigits: 4,
    });
  }
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Large amounts of dollars, short enough for a column: $992.8B. */
export function formatUsdShort(value: number | null | undefined, locale = "en-US"): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (Math.abs(value) < 10_000) return formatUsd(value);
  return value.toLocaleString(locale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  });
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
export function formatGain(value: number): string {
  // Less than half a cent is mostly what adding up leaves behind.
  if (Math.abs(value) < 0.005) return formatUsd(0);
  return `${value > 0 ? "+" : ""}${formatUsd(value)}`;
}

/** A day such as 2026-03-14, as Mar 14, 2026. */
export const formatDay = (day: string, locale = "en-US") =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
