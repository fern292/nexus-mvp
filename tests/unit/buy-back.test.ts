import { expect, it } from "vitest";
import { findBuyBacks } from "@/lib/buy-back";
import type { Purchase } from "@/lib/position";

const trade = (
  kind: Purchase["kind"],
  boughtOn: string,
  amount: number,
  paidUsd: number,
  isReward = false
): Purchase => ({ id: `${kind} ${boughtOn}`, kind, boughtOn, amount, paidUsd, isReward });
const old = trade("BUY", "2025-01-01", 1, 1000);
const sale = trade("SELL", "2026-10-01", 1, 400);

it("finds a purchase up to 30 days after a sale at a loss", () => {
  const again = (day: string) => findBuyBacks([old, sale, trade("BUY", day, 1, 450)]);
  expect(again("2026-10-31")).toEqual([
    { soldOn: "2026-10-01", lossUsd: 600, boughtOn: ["2026-10-31"] },
  ]);
  expect(again("2026-11-01")).toEqual([]);
});

it("finds a purchase before the sale when those coins are still there", () => {
  const before = trade("BUY", "2026-09-01", 1, 450);
  expect(findBuyBacks([old, sale, before])[0].boughtOn).toEqual(["2026-09-01"]);
  // Bought and sold again a few days later, and nothing is left.
  const quick = [trade("BUY", "2026-09-20", 1, 900), sale];
  expect(findBuyBacks(quick)).toEqual([]);
  expect(findBuyBacks(quick, "average")).toEqual([]);
});

it("leaves out gains, rewards and gifts", () => {
  const later = trade("BUY", "2026-10-05", 1, 450);
  expect(findBuyBacks([old, trade("SELL", "2026-10-01", 1, 4000), later])).toEqual([]);
  expect(findBuyBacks([old, sale, { ...later, isReward: true }])).toEqual([]);
  expect(findBuyBacks([old, sale, { ...later, paidUsd: 0 }])).toEqual([]);
});

it("goes by the way the cost is counted", () => {
  // The first coin cost $100 and the second $1,000, so $400 is a gain on the first only.
  const trades = [
    trade("BUY", "2025-01-01", 1, 100),
    trade("BUY", "2026-09-15", 1, 1000),
    trade("SELL", "2026-10-01", 1, 400),
  ];
  expect(findBuyBacks(trades)).toEqual([]);
  expect(findBuyBacks(trades, "average")).toEqual([
    { soldOn: "2026-10-01", lossUsd: 150, boughtOn: ["2026-09-15"] },
  ]);
});
