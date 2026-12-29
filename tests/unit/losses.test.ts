import { expect, it } from "vitest";
import { partWithMostLoss, spreadLoss } from "@/lib/losses";
import { sellPart } from "@/lib/what-if";

const coin = (held: number, price: number, ...lots: Array<[string, number, number]>) => ({
  coin: "LINK",
  held,
  price,
  lots: lots.map(([boughtOn, amount, each]) => ({ boughtOn, amount, each })),
});

it("sells up to the purchase that makes the loss the largest", () => {
  // 10 lose $50 and 10 more lose $100, but the last 20 would gain $200.
  const some = coin(40, 15, ["2025-01-01", 10, 20], ["2026-03-01", 10, 25], ["2026-05-01", 20, 5]);
  expect(partWithMostLoss(some)).toBe(0.5);
  expect(sellPart(some, 0.5, "2026-12-29")).toMatchObject({ longUsd: -50, shortUsd: -100 });
});

it("counts the gain on coins that have to go first", () => {
  // The first 10 gain $50, the next 10 lose $100.
  expect(partWithMostLoss(coin(20, 15, ["2025-01-01", 10, 10], ["2026-03-01", 10, 25]))).toBe(1);
  // Here the gain on the first is more than the loss on the second.
  expect(partWithMostLoss(coin(20, 15, ["2025-01-01", 10, 1], ["2026-03-01", 10, 25]))).toBe(0);
});

it("finds nothing without a loss worth a sale", () => {
  expect(partWithMostLoss(coin(10, 15, ["2026-01-01", 10, 5]))).toBe(0);
  expect(partWithMostLoss(coin(10, 15, ["2026-01-01", 10, 15.05]))).toBe(0);
  expect(partWithMostLoss(coin(10, 15))).toBe(0);
});

it("never sells more than someone has", () => {
  // Purchases that add up to more than is left, as some were spent without a note.
  expect(partWithMostLoss(coin(4, 15, ["2026-01-01", 10, 25]))).toBe(1);
});

it("takes losses off gains first, then up to $3,000 off other income, and keeps the rest", () => {
  expect(spreadLoss(500, 800)).toEqual({ againstGains: 500, againstIncome: 0, later: 0 });
  expect(spreadLoss(5000, 800)).toEqual({ againstGains: 800, againstIncome: 3000, later: 1200 });
  // Sales that already lost $2,000 this year leave $1,000 of the limit.
  expect(spreadLoss(1500, -2000)).toEqual({ againstGains: 0, againstIncome: 1000, later: 500 });
  expect(spreadLoss(100, -9000)).toEqual({ againstGains: 0, againstIncome: 0, later: 100 });
});
