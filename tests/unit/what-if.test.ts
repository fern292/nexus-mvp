import { expect, it } from "vitest";
import type { Purchase } from "@/lib/position";
import { addUpOutcomes, sellPart, toSellable } from "@/lib/what-if";

const trade = (kind: Purchase["kind"], boughtOn: string, amount: number, paidUsd: number) => ({
  id: `${kind} ${boughtOn}`,
  kind,
  boughtOn,
  amount,
  paidUsd,
});
const TODAY = "2026-12-28";
// The latest first. 4 of the first 10 are left after the sale.
const trades = [
  trade("SELL", "2026-02-01", 6, 60),
  trade("BUY", "2026-06-01", 10, 200),
  trade("BUY", "2025-01-01", 10, 50),
];

it("sells the coins that were bought first, and splits them by how long they were kept", () => {
  const coin = toSellable("LINK", 14, 15, trades);
  expect(sellPart(coin, 1, TODAY)).toEqual({
    amount: 14,
    receivedUsd: 210,
    longUsd: 40,
    shortUsd: -50,
    unknownUsd: 0,
    next: { day: "2027-06-02", amount: 10 },
  });
  expect(sellPart(coin, 0.25, TODAY)).toMatchObject({ longUsd: 35, shortUsd: null, next: null });
});

it("says what it doesn't know the cost of", () => {
  expect(sellPart(toSellable("LINK", 20, 15, trades), 1, TODAY).unknownUsd).toBe(90);
  expect(sellPart(toSellable("LINK", 2, 15, []), 1, TODAY)).toEqual({
    amount: 2,
    receivedUsd: 30,
    longUsd: null,
    shortUsd: null,
    unknownUsd: 30,
    next: null,
  });
});

it("adds coins up", () => {
  const all = [toSellable("A", 14, 15, trades), toSellable("B", 2, 15, [])];
  expect(addUpOutcomes(all.map((c) => sellPart(c, 1, TODAY)))).toEqual({
    receivedUsd: 240,
    longUsd: 40,
    shortUsd: -50,
    unknownUsd: 30,
  });
});
