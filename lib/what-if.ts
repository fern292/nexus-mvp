import type { Move, Purchase } from "@/lib/position";
import { isLongTerm, longFrom, openLots, type OpenLot } from "@/lib/tax-report";

/** A coin someone has, with the purchases that are still in it, the earliest first. */
export interface Sellable<Coin> {
  coin: Coin;
  held: number;
  price: number;
  lots: OpenLot[];
}

export const toSellable = <Coin>(
  coin: Coin,
  held: number,
  price: number,
  trades: Purchase[],
  moves: Move[] = []
): Sellable<Coin> => ({ coin, held, price, lots: openLots(trades, moves) });

export interface Outcome {
  amount: number;
  receivedUsd: number;
  /** Null when none of the coins fall in it. */
  shortUsd: number | null;
  longUsd: number | null;
  /** What would come in for coins that nobody knows the cost of. */
  unknownUsd: number;
  /** When the next of the coins kept for a year or less become long-term, and how many. */
  next: { day: string; amount: number } | null;
}

/** What selling a part of a coin would bring in on a day, the coins bought first going first. */
export function sellPart(
  { held, price, lots }: Sellable<unknown>,
  part: number,
  today: string
): Outcome {
  const amount = held * part;
  let rest = amount;
  let shortUsd: number | null = null;
  let longUsd: number | null = null;
  let next: Outcome["next"] = null;
  for (const lot of lots) {
    // Adding up typed numbers can leave a speck of difference.
    if (rest <= amount * 1e-6) break;
    const sold = Math.min(rest, lot.amount);
    const gain = sold * (price - lot.each);
    rest -= sold;
    if (isLongTerm(lot.boughtOn, today)) {
      longUsd = (longUsd ?? 0) + gain;
      continue;
    }
    shortUsd = (shortUsd ?? 0) + gain;
    const day = longFrom(lot.boughtOn);
    if (!next) next = { day, amount: sold };
    else if (next.day === day) next.amount += sold;
  }
  return {
    amount,
    receivedUsd: amount * price,
    shortUsd,
    longUsd,
    unknownUsd: rest <= amount * 1e-6 ? 0 : rest * price,
    next,
  };
}

/**
 * The coins someone still has that become long-term after one day, and at the latest on another.
 * The earliest first.
 */
export function becomingLong({ held, lots }: Sellable<unknown>, after: string, until: string) {
  let rest = held;
  const soon: Array<{ day: string; amount: number }> = [];
  for (const lot of lots) {
    const amount = Math.min(rest, lot.amount);
    if (amount <= 0) break;
    rest -= amount;
    const day = longFrom(lot.boughtOn);
    if (day > after && day <= until) soon.push({ day, amount });
  }
  return soon.sort((a, b) => a.day.localeCompare(b.day));
}

const plus = (a: number | null, b: number | null) =>
  a === null && b === null ? null : (a ?? 0) + (b ?? 0);

/** Several coins together. */
export const addUpOutcomes = (all: Outcome[]) =>
  all.reduce(
    (sum, o) => ({
      receivedUsd: sum.receivedUsd + o.receivedUsd,
      shortUsd: plus(sum.shortUsd, o.shortUsd),
      longUsd: plus(sum.longUsd, o.longUsd),
      unknownUsd: sum.unknownUsd + o.unknownUsd,
    }),
    { receivedUsd: 0, shortUsd: null, longUsd: null, unknownUsd: 0 } as Omit<
      Outcome,
      "amount" | "next"
    >
  );
