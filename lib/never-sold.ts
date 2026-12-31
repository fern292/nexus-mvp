import type { NamedCoin } from "@/lib/coin-names";

export const NEVER_SOLD = "/portfolio/never-sold";

/** Within this part of each other, selling and keeping came to the same. */
const SAME = 0.01;

export interface Sold {
  id: string;
  coin: NamedCoin;
  day: string;
  amount: number;
  receivedUsd: number;
}

export interface SoldSince extends Sold {
  /** What those coins would be worth now. Null without a price. */
  nowUsd: number | null;
}

export type Verdict = "sold" | "same" | "kept";

/** Which was better: having sold, or having kept them. */
export function judge(receivedUsd: number, nowUsd: number): Verdict {
  if (Math.abs(nowUsd - receivedUsd) <= Math.max(receivedUsd, nowUsd) * SAME) return "same";
  return nowUsd < receivedUsd ? "sold" : "kept";
}

export interface NeverSold {
  /** The latest first. */
  sales: SoldSince[];
  /** Of the sales whose coins have a price now. */
  receivedUsd: number;
  nowUsd: number;
  /** How many of those came out better by selling. */
  better: number;
  priced: number;
  /** By coin, those where it made the most difference first. */
  coins: Array<{ coin: NamedCoin; amount: number; receivedUsd: number; nowUsd: number }>;
}

/** What someone sold, next to what those coins would be worth today. */
export function compareSold(sold: Sold[], priceOf: (contract: string) => number | null): NeverSold {
  const sales = sold
    .map((sale): SoldSince => {
      const price = priceOf(sale.coin.contract);
      return { ...sale, nowUsd: price === null ? null : price * sale.amount };
    })
    .sort((a, b) => b.day.localeCompare(a.day));
  const coins = new Map<string, NeverSold["coins"][number]>();
  let [receivedUsd, nowUsd, better, priced] = [0, 0, 0, 0];
  for (const sale of sales) {
    if (sale.nowUsd === null) continue;
    priced++;
    receivedUsd += sale.receivedUsd;
    nowUsd += sale.nowUsd;
    if (judge(sale.receivedUsd, sale.nowUsd) === "sold") better++;
    const { coin } = sale;
    const sum = coins.get(coin.contract) ?? { coin, amount: 0, receivedUsd: 0, nowUsd: 0 };
    sum.amount += sale.amount;
    sum.receivedUsd += sale.receivedUsd;
    sum.nowUsd += sale.nowUsd;
    coins.set(coin.contract, sum);
  }
  const difference = (c: NeverSold["coins"][number]) => Math.abs(c.nowUsd - c.receivedUsd);
  return {
    sales,
    ...{ receivedUsd, nowUsd, better, priced },
    coins: [...coins.values()].sort((a, b) => difference(b) - difference(a)),
  };
}
