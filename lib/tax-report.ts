import { inOrder, isSpeck, type Purchase } from "@/lib/position";

/** Coins that were bought together and sold together: one line of the US Form 8949. */
export interface SoldLot<Coin> {
  coin: Coin;
  amount: number;
  /** Null when no purchase before the sale is written down. */
  boughtOn: string | null;
  soldOn: string;
  receivedUsd: number;
  costUsd: number | null;
  gainUsd: number | null;
  /** Kept for more than a year. Null when nobody knows. */
  isLong: boolean | null;
}

/**
 * Whether coins were kept for more than a year, counted the way the IRS does: from the day after
 * they were bought up to and including the day they were sold.
 */
export function isLongTerm(boughtOn: string, soldOn: string): boolean {
  const [year, month, day] = boughtOn.split("-").map(Number);
  const from = new Date(Date.UTC(year, month - 1, day + 1));
  from.setUTCFullYear(from.getUTCFullYear() + 1);
  return soldOn >= from.toISOString().slice(0, 10);
}

const cents = (usd: number) => Math.round(usd * 100) / 100;

/** What was sold of one coin, where the coins that were bought first are sold first. */
export function matchSales<Coin>(coin: Coin, trades: Purchase[]): SoldLot<Coin>[] {
  const lots: Array<{ boughtOn: string; left: number; each: number }> = [];
  const sold: SoldLot<Coin>[] = [];
  for (const trade of inOrder(trades)) {
    const each = trade.paidUsd / trade.amount;
    if (trade.kind === "BUY") {
      lots.push({ boughtOn: trade.boughtOn, left: trade.amount, each });
      continue;
    }
    const soldOn = trade.boughtOn;
    const parts: SoldLot<Coin>[] = [];
    let rest = trade.amount;
    while (rest > 0 && lots.length > 0) {
      const [lot] = lots;
      const amount = isSpeck(Math.abs(rest - lot.left), rest) ? rest : Math.min(rest, lot.left);
      parts.push({
        coin,
        amount,
        boughtOn: lot.boughtOn,
        soldOn,
        receivedUsd: cents(amount * each),
        costUsd: cents(amount * lot.each),
        gainUsd: null,
        isLong: isLongTerm(lot.boughtOn, soldOn),
      });
      rest -= amount;
      lot.left -= amount;
      if (lot.left <= 0 || isSpeck(lot.left, amount)) lots.shift();
    }
    if (rest > 0 && !isSpeck(rest, trade.amount)) {
      const receivedUsd = cents(rest * each);
      const unknown = { boughtOn: null, costUsd: null, gainUsd: null, isLong: null };
      parts.push({ coin, amount: rest, soldOn, receivedUsd, ...unknown });
    }
    // The lines of a sale have to add up to what it brought in, to the cent.
    const last = parts[parts.length - 1];
    const others = parts.slice(0, -1).reduce((sum, p) => sum + p.receivedUsd, 0);
    last.receivedUsd = cents(cents(trade.paidUsd) - others);
    for (const part of parts) {
      if (part.costUsd !== null) part.gainUsd = cents(part.receivedUsd - part.costUsd);
    }
    sold.push(...parts);
  }
  return sold;
}

export interface TaxTotal {
  receivedUsd: number;
  costUsd: number;
  gainUsd: number;
}

/** Several lines together. The cost and gain leave out lines where nobody knows them. */
export function addUpLots(lots: SoldLot<unknown>[]): TaxTotal {
  const sum = (pick: (lot: SoldLot<unknown>) => number | null) =>
    cents(lots.reduce((total, lot) => total + (pick(lot) ?? 0), 0));
  return {
    receivedUsd: sum((l) => l.receivedUsd),
    costUsd: sum((l) => l.costUsd),
    gainUsd: sum((l) => l.gainUsd),
  };
}

export interface TaxReport<Coin> {
  /** The years something was sold in, the latest first. */
  years: number[];
  year: number;
  /** What was sold that year, the earliest first. */
  lots: SoldLot<Coin>[];
}

/** The sales of one year. Without a year, or with one nothing was sold in, the latest. */
export function reportYear<Coin>(all: SoldLot<Coin>[], wanted: number | null): TaxReport<Coin> {
  const yearOf = (lot: SoldLot<Coin>) => Number(lot.soldOn.slice(0, 4));
  const years = [...new Set(all.map(yearOf))].sort((a, b) => b - a);
  const year =
    wanted !== null && years.includes(wanted) ? wanted : (years[0] ?? new Date().getUTCFullYear());
  const lots = all
    .filter((lot) => yearOf(lot) === year)
    .sort((a, b) => a.soldOn.localeCompare(b.soldOn));
  return { years, year, lots };
}

export const TAX_NOTES = [
  "The coins you bought first count as sold first. Coins kept for more than a year are long-term.",
  "Since 2025 the IRS wants this worked out for each wallet or account on its own. Nexus takes all your purchases of a coin together, so check it if you keep the same coin in several places.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.",
  "Which box to tick on Form 8949 depends on whether you got a Form 1099-DA from your exchange. Compare the amounts with that form.",
  "This is a record to help you, not tax advice.",
];
