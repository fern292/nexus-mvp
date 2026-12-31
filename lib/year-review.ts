import type { Trade } from "@/lib/purchases";

type Coin = Trade["coin"];

export interface CoinSum {
  coin: Coin;
  usd: number;
}

export interface YearReview {
  year: number;
  purchases: number;
  paidUsd: number;
  sales: number;
  receivedUsd: number;
  /** Of the sales whose cost is known. Null when none is. */
  gainUsd: number | null;
  /** Sales nobody knows the cost of. */
  unknown: number;
  rewards: number;
  rewardsUsd: number;
  /** The coin most was spent on. */
  mostBought: CoinSum | null;
  /** The coins whose sales made and lost the most. */
  best: CoinSum | null;
  worst: CoinSum | null;
  /** Coins bought for the first time ever, in the order it happened. */
  newCoins: Coin[];
  /** Only months in which something happened, the first one first. */
  months: Array<{ month: string; paidUsd: number; receivedUsd: number; rewardsUsd: number }>;
}

/** Less than this isn't a gain or a loss, as adding up leaves specks behind. */
const CENT = 0.01;

const yearOf = (trade: Trade) => Number(trade.boughtOn.slice(0, 4));

/** The years something was bought, sold or earned in, the latest first. */
export const yearsOf = (trades: Trade[]): number[] =>
  [...new Set(trades.map(yearOf))].sort((a, b) => b - a);

function addUpByCoin(entries: CoinSum[]): CoinSum[] {
  const sums = new Map<string, CoinSum>();
  for (const { coin, usd } of entries) {
    const sum = sums.get(coin.contract) ?? { coin, usd: 0 };
    sum.usd += usd;
    sums.set(coin.contract, sum);
  }
  return [...sums.values()].sort((a, b) => b.usd - a.usd);
}

/** What someone bought, sold and earned in a year, from everything they ever wrote down. */
export function reviewYear(trades: Trade[], year: number): YearReview {
  const own = trades.filter((t) => yearOf(t) === year);
  const sales = own.filter((t) => t.kind === "SELL" && t.spentAs !== "gift");
  const rewards = own.filter((t) => t.isReward);
  const purchases = own.filter((t) => t.kind === "BUY" && !t.isReward);
  const sum = (list: Trade[]) => list.reduce((total, t) => total + t.paidUsd, 0);

  const known = sales.flatMap(({ coin, gainUsd }) =>
    gainUsd === null ? [] : { coin, usd: gainUsd }
  );
  const gains = addUpByCoin(known);
  const spent = addUpByCoin(purchases.map((t) => ({ coin: t.coin, usd: t.paidUsd })));
  const best = gains[0];
  const worst = gains.at(-1);

  const first = new Map<string, Trade>();
  for (const trade of trades) {
    if (trade.kind === "SELL") continue;
    const before = first.get(trade.coin.contract);
    if (!before || trade.boughtOn < before.boughtOn) first.set(trade.coin.contract, trade);
  }

  const months = [...new Set(own.map((t) => t.boughtOn.slice(0, 7)))].sort().map((month) => {
    const inMonth = (list: Trade[]) => sum(list.filter((t) => t.boughtOn.startsWith(month)));
    return {
      month,
      paidUsd: inMonth(purchases),
      receivedUsd: inMonth(sales),
      rewardsUsd: inMonth(rewards),
    };
  });

  return {
    year,
    purchases: purchases.length,
    paidUsd: sum(purchases),
    sales: sales.length,
    receivedUsd: sum(sales),
    gainUsd: known.length > 0 ? known.reduce((total, k) => total + k.usd, 0) : null,
    unknown: sales.length - known.length,
    rewards: rewards.length,
    rewardsUsd: sum(rewards),
    mostBought: spent[0]?.usd > 0 ? spent[0] : null,
    best: best?.usd >= CENT ? best : null,
    worst: worst && worst.usd <= -CENT ? worst : null,
    newCoins: [...first.values()]
      .filter((t) => yearOf(t) === year)
      .sort((a, b) => a.boughtOn.localeCompare(b.boughtOn))
      .map((t) => t.coin),
    months,
  };
}
