import type { Purchase } from "@/lib/position";

/** A coin with everything someone bought and sold of it. */
export interface CoinTrades<Coin> {
  coin: Coin;
  trades: Purchase[];
}

interface Side<Coin> {
  coin: Coin;
  trade: Purchase;
}

/** One coin given for another. */
export interface Swap<Coin> {
  day: string;
  from: Side<Coin>;
  to: Side<Coin>;
}

/** How far apart the two sides of a swap can be, as a part of the larger. Fees take a little. */
const APART = 0.01;

const mayBeOnePlace = (a: Purchase, b: Purchase) =>
  !a.place || !b.place || a.place.toLowerCase() === b.place.toLowerCase();

/**
 * The swaps among someone's trades. They are kept as a sale and a purchase, so this looks for the
 * two of different coins on one day that were worth about the same. The closest pair goes first,
 * and each trade is in one swap at most.
 */
export function findSwaps<Coin extends { contract: string }>(
  coins: CoinTrades<Coin>[]
): Swap<Coin>[] {
  const days = new Map<string, { sales: Side<Coin>[]; purchases: Side<Coin>[] }>();
  for (const { coin, trades } of coins) {
    for (const trade of trades) {
      // What was paid with or given away brought in no other coin.
      if (trade.isReward || trade.spentAs || !(trade.paidUsd > 0)) continue;
      const day = days.get(trade.boughtOn) ?? { sales: [], purchases: [] };
      (trade.kind === "SELL" ? day.sales : day.purchases).push({ coin, trade });
      days.set(trade.boughtOn, day);
    }
  }
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([day, { sales, purchases }]) => {
      const pairs = sales
        .flatMap((from) =>
          purchases
            .filter((to) => to.coin.contract !== from.coin.contract)
            .filter((to) => mayBeOnePlace(from.trade, to.trade))
            .map((to) => {
              const [a, b] = [from.trade.paidUsd, to.trade.paidUsd];
              return { day, from, to, apart: Math.abs(a - b) / Math.max(a, b) };
            })
        )
        .filter(({ apart }) => apart <= APART)
        .sort((a, b) => a.apart - b.apart);
      const used = new Set<Purchase>();
      return pairs.flatMap(({ from, to }) => {
        if (used.has(from.trade) || used.has(to.trade)) return [];
        used.add(from.trade).add(to.trade);
        return [{ day, from, to }];
      });
    });
}

export type Step<Coin> =
  ({ kind: "buy" | "sell"; day: string } & Side<Coin>) | ({ kind: "swap" } & Swap<Coin>);

/** Swaps of one day, where a coin that comes in with one can go out with the next. */
function inTurn<Coin extends { contract: string }>(swaps: Swap<Coin>[]): Swap<Coin>[] {
  const waiting = [...swaps];
  const sorted: Swap<Coin>[] = [];
  while (waiting.length > 0) {
    const isReady = ({ from }: Swap<Coin>) =>
      !waiting.some(({ to }) => to.coin.contract === from.coin.contract);
    // In a circle, any of them can be the first.
    sorted.push(...waiting.splice(Math.max(0, waiting.findIndex(isReady)), 1));
  }
  return sorted;
}

/**
 * Everything someone did with all their coins, in order. Within a day coins are bought first, then
 * swapped, then sold.
 */
export function stepByStep<Coin extends { contract: string }>(
  coins: CoinTrades<Coin>[],
  swaps: Swap<Coin>[]
): Step<Coin>[] {
  const swapped = new Set(swaps.flatMap(({ from, to }) => [from.trade, to.trade]));
  const days = new Map<string, { buy: Step<Coin>[]; sell: Step<Coin>[]; swap: Swap<Coin>[] }>();
  const dayOf = (day: string) => {
    const own = days.get(day) ?? { buy: [], sell: [], swap: [] };
    days.set(day, own);
    return own;
  };
  for (const { coin, trades } of coins) {
    for (const trade of trades) {
      if (swapped.has(trade)) continue;
      const kind = trade.kind === "SELL" ? "sell" : "buy";
      dayOf(trade.boughtOn)[kind].push({ kind, day: trade.boughtOn, coin, trade });
    }
  }
  for (const swap of swaps) dayOf(swap.day).swap.push(swap);
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([, { buy, swap, sell }]) => [
      ...buy,
      ...inTurn(swap).map((s) => ({ kind: "swap" as const, ...s })),
      ...sell,
    ]);
}
