import type { Trade } from "@/lib/purchases";
import { nameTrade } from "@/lib/spent";

/** The heads of the table of purchases and sales. An import reads the same ones. */
const HEADS = [
  "Date",
  "Type",
  "Coin",
  "Amount",
  "Total",
  "Name",
  "Price each",
  "Gain",
  "Contract",
  "Place",
];

/** A spreadsheet runs text that starts like this as a formula, and anyone can name a coin. */
const isFormula = (text: string) => /^[=+\-@\t\r]/.test(text);

function cell(value: string | number | null): string {
  if (value === null) return "";
  if (typeof value === "number") {
    // Without an exponent, as not every program reads those.
    return Math.abs(value) >= 1e-6 || value === 0
      ? String(value)
      : value.toFixed(20).replace(/0+$/, "");
  }
  const text = isFormula(value) ? `'${value}` : value;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Purchases and sales as a plain file, which can be imported again. */
export function writeCsv(trades: Trade[]): string {
  const rows = trades.map((trade) => {
    const { coin, boughtOn, amount, paidUsd, gainUsd, place } = trade;
    return [
      boughtOn,
      nameTrade(trade),
      coin.symbol || coin.name,
      amount,
      paidUsd,
      coin.name,
      paidUsd / amount,
      gainUsd,
      coin.contract,
      place ?? null,
    ];
  });
  // The mark in front tells Excel that names can have any letter in them.
  return `\uFEFF${[HEADS, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}

export interface YearOfSales {
  year: number;
  sales: number;
  receivedUsd: number;
  /** Of the sales whose cost is known. */
  gainUsd: number;
  unknown: number;
}

/** What sales brought in, by year, the latest first. */
export function salesByYear(trades: Trade[]): YearOfSales[] {
  const years = new Map<number, YearOfSales>();
  for (const { kind, spentAs, boughtOn, paidUsd, gainUsd } of trades) {
    if (kind !== "SELL" || spentAs === "gift") continue;
    const year = Number(boughtOn.slice(0, 4));
    const sum = years.get(year) ?? { year, sales: 0, receivedUsd: 0, gainUsd: 0, unknown: 0 };
    sum.sales++;
    sum.receivedUsd += paidUsd;
    if (gainUsd === null) sum.unknown++;
    else sum.gainUsd += gainUsd;
    years.set(year, sum);
  }
  return [...years.values()].sort((a, b) => b.year - a.year);
}
