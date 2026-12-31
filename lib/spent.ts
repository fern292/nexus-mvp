import type { Purchase } from "@/lib/position";

export const SPENT = "/portfolio/spent";

/** How coins can leave without being sold for money. In English, also the key of a translation. */
export const SPENT_AS = {
  paid: "I paid for something with them",
  gift: "I gave them away",
} as const;
export type SpentAs = keyof typeof SPENT_AS;

/** Only a sale can be one of these. Null for one that brought in money, or a purchase. */
export const readSpentAs = (value: unknown, kind: Purchase["kind"]): SpentAs | null =>
  kind === "SELL" && typeof value === "string" && Object.hasOwn(SPENT_AS, value)
    ? (value as SpentAs)
    : null;

/** What a spreadsheet calls a trade. An import reads the same words. */
export const nameTrade = ({
  kind,
  isReward,
  spentAs,
}: Pick<Purchase, "kind" | "isReward" | "spentAs">) =>
  spentAs === "paid"
    ? "Spent"
    : spentAs === "gift"
      ? "Gave away"
      : kind === "SELL"
        ? "Sell"
        : isReward
          ? "Reward"
          : "Buy";

/** For "How much ETH did you ...?". */
export const tradeVerb = (trade: {
  isSale: boolean;
  isReward: boolean;
  spentAs: SpentAs | null;
}) =>
  trade.spentAs === "paid"
    ? "spend"
    : trade.spentAs === "gift"
      ? "give"
      : trade.isSale
        ? "sell"
        : trade.isReward
          ? "get"
          : "buy";

interface Out {
  spentAs?: SpentAs | null;
  boughtOn: string;
  amount: number;
  paidUsd: number;
  coin: { contract: string };
}

export interface SpentSum {
  paidUsd: number;
  givenUsd: number;
}

const addUp = (list: Out[]): SpentSum => {
  const sum = (as: SpentAs) =>
    list.filter((t) => t.spentAs === as).reduce((total, t) => total + t.paidUsd, 0);
  return { paidUsd: sum("paid"), givenUsd: sum("gift") };
};

/** What someone paid with coins and gave away, the latest first, and what it would be worth now. */
export function workOutSpent<T extends Out>(
  trades: T[],
  priceOf: (contract: string) => number | null
) {
  const spent = trades
    .filter((t) => t.spentAs)
    .sort((a, b) => b.boughtOn.localeCompare(a.boughtOn))
    .map((trade) => {
      const price = priceOf(trade.coin.contract);
      return { ...trade, nowUsd: price === null ? null : price * trade.amount };
    });
  const priced = spent.filter((t) => t.nowUsd !== null);
  const years = Map.groupBy(spent, (t) => Number(t.boughtOn.slice(0, 4)));
  return {
    spent,
    ...addUp(spent),
    /** Of those with a price today: worth when they left, and now. */
    thenUsd: priced.reduce((sum, t) => sum + t.paidUsd, 0),
    nowUsd: priced.reduce((sum, t) => sum + (t.nowUsd ?? 0), 0),
    unpriced: spent.length - priced.length,
    years: [...years].map(([year, list]) => ({ year, ...addUp(list) })),
  };
}
