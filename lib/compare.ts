import type { NamedCoin } from "@/lib/coin-names";
import { inOrder, isSpeck, type Purchase } from "@/lib/position";

/** What dollars did in a coin, and what the same dollars would have done in Bitcoin. */
export interface Comparison {
  /** What was paid for the coins that count. */
  paidUsd: number;
  gainUsd: number;
  bitcoinGainUsd: number;
}

export interface ComparisonReport extends Comparison {
  /** The part of the gain that came in as rewards, which nobody paid for. */
  rewardsUsd: number;
  /** The first day something was bought. */
  since: string;
  /** Each coin on its own, the one that beat Bitcoin by most first. */
  coins: Array<Comparison & { coin: NamedCoin }>;
  /** Coins that can't be compared, as a price is missing. */
  left: string[];
}

/**
 * Each time someone bought a coin they buy Bitcoin for the same dollars instead, and sell that part
 * of it on the day they sold the coin. Coins count as far as purchases explain them, at their
 * average, as everywhere in Nexus. A reward cost nothing, so it brings no Bitcoin. Null when a
 * price is missing or there is nothing to compare.
 */
export function compareCoin(
  trades: Purchase[],
  held: number,
  price: number | null,
  bitcoin: { on: (day: string) => number | null; now: number }
): (Comparison & { rewardsUsd: number }) | null {
  const pool = { amount: 0, cost: 0, rewards: 0, bitcoin: 0 };
  const sum = { paidUsd: 0, gainUsd: 0, bitcoinGainUsd: 0, rewardsUsd: 0 };
  /** Turn a part of the coins into dollars, on both sides. */
  const cashIn = (amount: number, usd: number, bitcoinUsd: number) => {
    const share = pool.amount > 0 ? amount / pool.amount : 0;
    const cost = pool.cost * share;
    sum.paidUsd += cost;
    sum.gainUsd += usd - cost;
    sum.bitcoinGainUsd += pool.bitcoin * share * bitcoinUsd - cost;
    sum.rewardsUsd += pool.rewards * share;
    pool.cost -= cost;
    pool.bitcoin -= pool.bitcoin * share;
    pool.rewards -= pool.rewards * share;
    pool.amount = isSpeck(pool.amount - amount, pool.amount) ? 0 : pool.amount - amount;
  };

  let isCompared = false;
  for (const trade of inOrder(trades)) {
    const usd = bitcoin.on(trade.boughtOn);
    if (usd === null) return null;
    if (trade.kind === "SELL") {
      const known = Math.min(trade.amount, pool.amount);
      if (known <= 0) continue;
      cashIn(known, (trade.paidUsd * known) / trade.amount, usd);
      isCompared = true;
      continue;
    }
    pool.amount += trade.amount;
    if (trade.isReward) pool.rewards += trade.paidUsd;
    else {
      pool.cost += trade.paidUsd;
      pool.bitcoin += trade.paidUsd / usd;
    }
  }
  const counted = Math.min(held, pool.amount);
  if (counted > 0) {
    if (price === null) return null;
    cashIn(counted, counted * price, bitcoin.now);
    isCompared = true;
  }
  return isCompared ? sum : null;
}
