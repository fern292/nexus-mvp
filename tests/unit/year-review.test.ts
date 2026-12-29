import { expect, it } from "vitest";
import type { Trade } from "@/lib/purchases";
import { reviewYear, yearsOf } from "@/lib/year-review";

const trade = (
  symbol: string,
  boughtOn: string,
  paidUsd: number,
  more: Partial<Trade> = {}
): Trade => ({
  id: `${symbol} ${boughtOn}`,
  kind: "BUY",
  boughtOn,
  amount: 1,
  paidUsd,
  coin: { contract: symbol, id: null, symbol, name: symbol },
  gainUsd: null,
  ...more,
});
const sale = (symbol: string, day: string, usd: number, gainUsd: number | null) =>
  trade(symbol, day, usd, { kind: "SELL", gainUsd });

const TRADES = [
  trade("ETH", "2024-12-31", 100),
  trade("ETH", "2025-01-01", 50),
  trade("BTC", "2025-03-05", 40),
  trade("BTC", "2025-03-09", 30),
  trade("SOL", "2025-03-20", 5, { isReward: true }),
  sale("ETH", "2025-06-01", 90, 20),
  sale("BTC", "2025-12-31", 10, -25),
  sale("XRP", "2025-12-31", 7, null),
  sale("ETH", "2026-01-01", 500, 400),
];

it("adds up a year and nothing of the ones around it", () => {
  expect(yearsOf(TRADES)).toEqual([2026, 2025, 2024]);
  const review = reviewYear(TRADES, 2025);
  expect(review).toMatchObject({
    purchases: 3,
    paidUsd: 120,
    sales: 3,
    receivedUsd: 107,
    gainUsd: -5,
    unknown: 1,
    rewards: 1,
    rewardsUsd: 5,
    mostBought: { coin: { symbol: "BTC" }, usd: 70 },
    best: { coin: { symbol: "ETH" }, usd: 20 },
    worst: { coin: { symbol: "BTC" }, usd: -25 },
  });
  expect(review.newCoins.map((c) => c.symbol)).toEqual(["BTC", "SOL"]);
  expect(review.months).toEqual([
    { month: "2025-01", paidUsd: 50, receivedUsd: 0, rewardsUsd: 0 },
    { month: "2025-03", paidUsd: 70, receivedUsd: 0, rewardsUsd: 5 },
    { month: "2025-06", paidUsd: 0, receivedUsd: 90, rewardsUsd: 0 },
    { month: "2025-12", paidUsd: 0, receivedUsd: 17, rewardsUsd: 0 },
  ]);
});

it("says nothing about what didn't happen", () => {
  expect(reviewYear([sale("XRP", "2025-12-31", 7, null)], 2025)).toMatchObject({
    gainUsd: null,
    mostBought: null,
    best: null,
    worst: null,
    newCoins: [],
  });
  // Only one coin was sold, at a gain. So none lost anything.
  expect(reviewYear(TRADES, 2026)).toMatchObject({ best: { usd: 400 }, worst: null });
});
