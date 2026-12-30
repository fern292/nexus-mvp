import type { Move, Purchase } from "@/lib/position";
import {
  isLongTerm,
  matchAverage,
  matchUk,
  isLotMethod,
  type LotMethod,
  oldFrom,
  openLots,
  type OpenLot,
  type TaxMethod,
  taxYearOf,
} from "@/lib/tax-report";

/** How much of a coin can be sold on the page, in percent. */
export const PARTS = [25, 50, 75, 100];

/** A coin someone has, with the purchases that are still in it, the earliest first. */
export interface Sellable<Coin> {
  coin: Coin;
  held: number;
  price: number;
  lots: OpenLot[];
  /** Whose rules say when coins are kept for long. Without one, those of the United States. */
  method?: LotMethod;
}

export const toSellable = <Coin>(
  coin: Coin,
  held: number,
  price: number,
  trades: Purchase[],
  moves: Move[] = [],
  method: LotMethod | "first" = "first"
): Sellable<Coin> => ({
  coin,
  held,
  price,
  lots: openLots(trades, moves, method),
  ...(method !== "first" && { method }),
});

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
  { held, price, lots, method }: Sellable<unknown>,
  part: number,
  today: string
): Outcome & { parts: Array<{ gainUsd: number; isLong: boolean }> } {
  const amount = held * part;
  let rest = amount;
  let shortUsd: number | null = null;
  let longUsd: number | null = null;
  let next: Outcome["next"] = null;
  const parts: Array<{ gainUsd: number; isLong: boolean }> = [];
  for (const lot of lots) {
    // Adding up typed numbers can leave a speck of difference.
    if (rest <= amount * 1e-6) break;
    const sold = Math.min(rest, lot.amount);
    const gain = sold * (price - lot.each);
    rest -= sold;
    const isLong = isLongTerm(lot.boughtOn, today, method);
    parts.push({ gainUsd: gain, isLong });
    if (isLong) {
      longUsd = (longUsd ?? 0) + gain;
      continue;
    }
    shortUsd = (shortUsd ?? 0) + gain;
    const day = oldFrom(lot.boughtOn, method);
    if (!day) continue;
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
    parts,
  };
}

/**
 * The coins someone still has that become long-term after one day, and at the latest on another.
 * The earliest first.
 */
export function becomingLong(
  { held, lots, method }: Sellable<unknown>,
  after: string,
  until: string
) {
  let rest = held;
  const soon: Array<{ day: string; amount: number }> = [];
  for (const lot of lots) {
    const amount = Math.min(rest, lot.amount);
    if (amount <= 0) break;
    rest -= amount;
    const day = oldFrom(lot.boughtOn, method);
    if (day && day > after && day <= until) soon.push({ day, amount });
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

/** The ways that don't look at how long coins were kept. */
export type PoolMethod = Exclude<TaxMethod, "first" | "france" | LotMethod>;
export const isPoolMethod = (method: TaxMethod): method is PoolMethod =>
  method !== "first" && method !== "france" && !isLotMethod(method);

/** What selling a part of a coin would do in a country without short-term and long-term. */
export interface PoolOutcome {
  amount: number;
  received: number;
  /** Null when nobody knows what any of the coins cost. */
  gain: number | null;
  /** What would come in for coins that nobody knows the cost of. */
  unknown: number;
}

const matchPool = (trades: Purchase[], method: PoolMethod) =>
  method === "uk" ? matchUk(null, trades) : matchAverage(null, trades);

/**
 * What selling a part of a coin on a day would change. It is worked out as if the sale were written
 * down, less the same without it, so that other trades of that day and before count as they should.
 */
export function sellPooled(
  trades: Purchase[],
  { held, price }: { held: number; price: number },
  part: number,
  today: string,
  method: PoolMethod
): PoolOutcome {
  const amount = held * part;
  const received = amount * price;
  const sale: Purchase = { id: "", kind: "SELL", boughtOn: today, amount, paidUsd: received };
  const sums = (all: Purchase[]) => {
    const lots = matchPool(all, method);
    const known = lots.filter((lot) => lot.costUsd !== null);
    return {
      gain: known.reduce((sum, lot) => sum + lot.gainUsd!, 0),
      known: known.reduce((sum, lot) => sum + lot.receivedUsd, 0),
    };
  };
  const [before, after] = [sums(trades), sums([...trades, sale])];
  const isKnown = after.known - before.known > 0;
  const unknown = received - (after.known - before.known);
  return {
    amount,
    received,
    gain: isKnown ? after.gain - before.gain : null,
    // The lines are rounded to cents, which can leave one over.
    unknown: unknown > 0.02 ? unknown : 0,
  };
}

/** What sales made in the tax year a day is in, losses taken off. */
export const gainThisYear = (trades: Purchase[], today: string, method: PoolMethod) =>
  matchPool(trades, method)
    .filter((lot) => taxYearOf(lot.soldOn, method) === taxYearOf(today, method))
    .reduce((sum, lot) => sum + (lot.gainUsd ?? 0), 0);

/** Several coins together. */
export const addUpPooled = (all: Array<Omit<PoolOutcome, "amount">>) =>
  all.reduce<Omit<PoolOutcome, "amount">>(
    (sum, o) => ({
      received: sum.received + o.received,
      gain: plus(sum.gain, o.gain),
      unknown: sum.unknown + o.unknown,
    }),
    { received: 0, gain: null, unknown: 0 }
  );
