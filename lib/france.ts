import { isSpeck } from "@/lib/position";
import { type CoinTrades, findSwaps, stepByStep, type Swap } from "@/lib/swaps";
import type { SoldLot } from "@/lib/tax-report";

/** When all sales of a year bring in no more than this, in euros, none of the gain is taxed. */
export const FRENCH_LIMIT = 305;

const cents = (amount: number) => Math.round(amount * 100) / 100;

/** What a coin cost around noon on a day, in the same money as the trades. */
export type PriceOn = (contract: string, day: string) => number | null;

export interface FrenchBook<Coin> {
  sold: SoldLot<Coin>[];
  swaps: Swap<Coin>[];
  /** What all coins that are left cost together. */
  paid: number;
  /** How much of each coin should be left, by contract. */
  held: Map<string, number>;
}

/** The days something was sold for money, for which every coin needs a price. */
export function frenchSaleDays<Coin extends { contract: string }>(coins: CoinTrades<Coin>[]) {
  const steps = stepByStep(coins, findSwaps(coins));
  return [...new Set(steps.flatMap((step) => (step.kind === "sell" ? step.day : [])))];
}

/**
 * What was sold, the way article 150 VH bis of the French tax code counts it. All coins are one
 * portfolio: a sale costs the part of what all of them cost that it is of what all of them were
 * worth just before. Giving one coin for another changes nothing but which coins there are.
 */
export function matchFrance<Coin extends { contract: string }>(
  coins: CoinTrades<Coin>[],
  priceOn: PriceOn
): FrenchBook<Coin> {
  const held = new Map<string, number>();
  const sold: SoldLot<Coin>[] = [];
  const swaps = findSwaps(coins);
  let paid = 0;
  const add = ({ contract }: Coin, amount: number) => {
    const left = (held.get(contract) ?? 0) + amount;
    held.set(contract, left < 0 || isSpeck(left, Math.abs(amount)) ? 0 : left);
  };
  for (const step of stepByStep(coins, swaps)) {
    if (step.kind === "swap") {
      add(step.from.coin, -step.from.trade.amount);
      add(step.to.coin, step.to.trade.amount);
      continue;
    }
    const { coin, trade, day } = step;
    if (step.kind === "buy") {
      add(coin, trade.amount);
      paid += trade.paidUsd;
      continue;
    }
    const known = held.get(coin.contract) ?? 0;
    const isShort = known < trade.amount && !isSpeck(trade.amount - known, trade.amount);
    let worth = 0;
    const unpriced: string[] = [];
    for (const [contract, amount] of held) {
      if (contract === coin.contract || amount <= 0) continue;
      const price = priceOn(contract, day);
      if (price === null) unpriced.push(contract);
      else worth += amount * price;
    }
    // What this coin really sold for says more than a price at noon, and selling all is all of it.
    worth += (Math.max(known, trade.amount) * trade.paidUsd) / trade.amount;
    const cost = worth > 0 ? paid * Math.min(1, trade.paidUsd / worth) : 0;
    const receivedUsd = cents(trade.paidUsd);
    const costUsd = cents(cost);
    // A gift isn't taxed, but it takes its part of what everything cost with it all the same.
    if (trade.spentAs !== "gift")
      sold.push({
        coin,
        amount: trade.amount,
        boughtOn: null,
        soldOn: day,
        receivedUsd,
        costUsd,
        gainUsd: cents(receivedUsd - costUsd),
        isLong: null,
        ...(trade.place && { place: trade.place }),
        whole: { worth: cents(worth), paid: cents(paid), unpriced, isShort },
      });
    paid -= cost;
    add(coin, -trade.amount);
  }
  return { sold, swaps, paid, held };
}

/** What a year's sales come to. A loss only comes off gains of the same year. */
export function countFrance(sales: Array<{ receivedUsd: number; gainUsd: number | null }>) {
  const received = cents(sales.reduce((sum, s) => sum + s.receivedUsd, 0));
  const net = cents(sales.reduce((sum, s) => sum + (s.gainUsd ?? 0), 0));
  return { received, net, taxed: received > FRENCH_LIMIT ? Math.max(0, net) : 0 };
}

/** What all coins cost together, and which there are now, in the same money. */
interface FrenchHolding {
  paid: number;
  coins: Array<{ held: number; price: number }>;
}

/**
 * What selling coins for an amount would gain. It is the same part of any amount, as each sale
 * takes as much of what everything cost as of what everything is worth.
 */
export function sellFrench({ paid, coins }: FrenchHolding, received: number) {
  const worth = coins.reduce((sum, { held, price }) => sum + held * price, 0);
  const rate = worth > 0 ? 1 - paid / worth : 0;
  return { rate, gain: received * rate };
}

/** A year with one more sale in it. */
export const addToYear = (
  soFar: { received: number; net: number },
  received: number,
  gain: number
) =>
  countFrance([
    { receivedUsd: soFar.received, gainUsd: soFar.net },
    { receivedUsd: received, gainUsd: gain },
  ]);
