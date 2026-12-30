import { describe, expect, it } from "vitest";
import type { Purchase } from "@/lib/position";
import {
  addUpOutcomes,
  addUpPooled,
  gainThisYear,
  sellPart,
  sellPooled,
  toSellable,
} from "@/lib/what-if";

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
    parts: [
      { gainUsd: 40, isLong: true },
      { gainUsd: -50, isLong: false },
    ],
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
    parts: [],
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

describe("in the United Kingdom and Canada", () => {
  // 14 are left, which cost 20 + 200 at the average way: 4 of 5 each, and 10 of 20 each.
  const coin = { held: 14, price: 15 };

  it("counts what is sold at the average of all", () => {
    expect(sellPooled(trades, coin, 1, TODAY, "average")).toEqual({
      amount: 14,
      received: 210,
      gain: -10,
      unknown: 0,
    });
    expect(sellPooled(trades, coin, 0.5, TODAY, "average").gain).toBeCloseTo(-5);
    expect(sellPooled(trades, coin, 0.5, TODAY, "uk").gain).toBeCloseTo(-5);
  });

  it("uses what was bought the same day first in the UK", () => {
    const more = [trade("BUY", TODAY, 7, 70), ...trades];
    // 7 of the 21 for 10 each, and not the average of 290 / 21.
    const third = { held: 21, price: 15 };
    expect(sellPooled(more, third, 1 / 3, TODAY, "uk").gain).toBeCloseTo(35);
    expect(sellPooled(more, third, 1 / 3, TODAY, "average").gain).toBeCloseTo(105 - 290 / 3);
  });

  it("only counts what the sale changes when more was sold that day", () => {
    const sold = [trade("SELL", TODAY, 7, 140), ...trades];
    expect(sellPooled(sold, { held: 7, price: 15 }, 1, TODAY, "uk").gain).toBeCloseTo(-5);
    expect(sellPooled(sold, { held: 7, price: 15 }, 1, TODAY, "average").gain).toBeCloseTo(-5);
  });

  it("says what it doesn't know the cost of", () => {
    expect(sellPooled([], coin, 1, TODAY, "uk")).toMatchObject({ gain: null, unknown: 210 });
    const some = sellPooled(trades, { held: 20, price: 15 }, 1, TODAY, "average");
    expect(some).toMatchObject({ received: 300, gain: -10 });
    expect(some.unknown).toBeCloseTo(90);
    expect(addUpPooled([some, sellPooled([], coin, 1, TODAY, "average")])).toEqual({
      received: 510,
      gain: -10,
      unknown: expect.closeTo(300),
    });
  });

  it("adds up the year so far, which starts on April 6 in the UK", () => {
    // 6 for 60 that cost 5 each.
    expect(gainThisYear(trades, TODAY, "average")).toBe(30);
    expect(gainThisYear(trades, TODAY, "uk")).toBe(0);
    expect(gainThisYear(trades, "2026-04-05", "uk")).toBe(30);
  });
});
