import { describe, expect, it } from "vitest";
import { findBuyBacks } from "@/lib/buy-back";
import { frenchSaleDays, matchFrance } from "@/lib/france";
import { measurePosition, type Purchase } from "@/lib/position";
import type { Trade } from "@/lib/purchases";
import { nameTrade, readSpentAs, type SpentAs, workOutSpent } from "@/lib/spent";
import { findSwaps } from "@/lib/swaps";
import {
  type LotMethod,
  matchAverage,
  matchPortugal,
  matchSales,
  matchUk,
  openLots,
} from "@/lib/tax-report";
import { readTradeFile } from "@/lib/trade-files";
import { salesByYear, writeCsv } from "@/lib/trade-table";
import { reviewYear } from "@/lib/year-review";

let next = 0;
const buy = (boughtOn: string, amount: number, paidUsd: number): Purchase => ({
  id: String(next++),
  kind: "BUY",
  boughtOn,
  amount,
  paidUsd,
});
const out = (
  boughtOn: string,
  amount: number,
  paidUsd: number,
  spentAs: SpentAs | null
): Purchase => ({ id: String(next++), kind: "SELL", boughtOn, amount, paidUsd, spentAs });

const LINK = { contract: "link", id: null, symbol: "LINK", name: "Chainlink" };
const named = (trade: Purchase, gainUsd: number | null = null): Trade => ({
  ...trade,
  coin: LINK,
  gainUsd,
});

it("only takes a way of spending for coins that left", () => {
  expect(readSpentAs("paid", "SELL")).toBe("paid");
  expect(readSpentAs("gift", "BUY")).toBeNull();
  expect(readSpentAs("toString", "SELL")).toBeNull();
  expect(readSpentAs(undefined, "SELL")).toBeNull();
});

it("adds up what was paid and given away, by year, next to today", () => {
  const trades = [
    named(buy("2024-01-01", 9, 90)),
    named(out("2024-05-01", 1, 10, "paid")),
    named(out("2025-05-01", 2, 40, "gift")),
    named(out("2025-06-01", 1, 30, null)),
    { ...named(out("2025-07-01", 1, 5, "paid")), coin: { ...LINK, contract: "gone" } },
  ];
  const answer = workOutSpent(trades, (contract) => (contract === "link" ? 15 : null));
  expect(answer).toMatchObject({
    paidUsd: 15,
    givenUsd: 40,
    thenUsd: 50,
    nowUsd: 45,
    unpriced: 1,
    years: [
      { year: 2025, paidUsd: 5, givenUsd: 40 },
      { year: 2024, paidUsd: 10, givenUsd: 0 },
    ],
  });
  expect(answer.spent.map((t) => t.nowUsd)).toEqual([null, 30, 15]);
});

it("counts a gift as gone, and as no gain", () => {
  const gift = out("2025-05-01", 1, 50, "gift");
  const paid = out("2025-06-01", 1, 50, "paid");
  const position = measurePosition([buy("2025-01-01", 4, 40), gift, paid], 2, 10)!;
  expect(position).toMatchObject({ costUsd: 20, missing: 0, takenUsd: 40 });
  expect(position.sales.has(gift.id)).toBe(false);

  const trades = [named(gift), named(paid, 40)];
  expect(salesByYear(trades)).toEqual([
    { year: 2025, sales: 1, receivedUsd: 50, gainUsd: 40, unknown: 0 },
  ]);
  expect(reviewYear(trades, 2025)).toMatchObject({ sales: 1, unknown: 0, receivedUsd: 50 });
});

it("writes and reads its own words in a file", () => {
  const trades = [
    named(out("2025-05-01", 1, 50, "gift")),
    named(out("2025-06-01", 1, 50, "paid")),
    named(out("2025-07-01", 1, 50, null)),
  ];
  expect(trades.map(nameTrade)).toEqual(["Gave away", "Spent", "Sell"]);
  const { trades: read } = readTradeFile(writeCsv(trades));
  expect(read.map((t) => [t.kind, t.spentAs])).toEqual([
    ["SELL", "gift"],
    ["SELL", "paid"],
    ["SELL", undefined],
  ]);
});

describe("in the tax report", () => {
  const gains = (method: LotMethod | "first", spentAs: SpentAs, worth: number) =>
    matchSales(
      null,
      [buy("2025-01-01", 2, 20), out("2025-05-01", 1, worth, spentAs)],
      [],
      method
    ).map((lot) => lot.gainUsd);

  it("paying with coins is a sale everywhere", () => {
    for (const method of ["first", "germany", "australia", "spain", "portugal"] as const) {
      expect(gains(method, "paid", 50)).toEqual([40]);
    }
  });

  it("a gift is one in some countries only", () => {
    for (const method of ["first", "germany", "portugal"] as const) {
      expect(gains(method, "gift", 50)).toEqual([]);
    }
    expect(gains("australia", "gift", 50)).toEqual([40]);
    expect(gains("australia", "gift", 4)).toEqual([-6]);
    // Spain taxes the gain, and leaves out a loss.
    expect(gains("spain", "gift", 50)).toEqual([40]);
    expect(gains("spain", "gift", 4)).toEqual([]);
    const trades = [buy("2025-01-01", 2, 20), out("2025-05-01", 1, 50, "gift")];
    expect(matchUk(null, trades).map((l) => l.gainUsd)).toEqual([40]);
    expect(matchAverage(null, trades).map((l) => l.gainUsd)).toEqual([40]);
    expect(matchPortugal([{ coin: LINK, trades }]).sold).toEqual([]);
  });

  it("the coins given away are gone, the ones bought first before others", () => {
    const trades = [
      buy("2025-01-01", 1, 10),
      buy("2025-02-01", 1, 30),
      out("2025-05-01", 1, 50, "gift"),
      out("2025-06-01", 1, 50, null),
    ];
    expect(matchSales(null, trades)).toMatchObject([{ boughtOn: "2025-02-01", gainUsd: 20 }]);
    expect(openLots(trades.slice(0, 3))).toMatchObject([{ boughtOn: "2025-02-01", amount: 1 }]);
  });

  it("France lets a gift take its part of the cost, without a line", () => {
    const trades = [
      buy("2026-01-01", 2, 20),
      out("2026-02-01", 1, 50, "gift"),
      out("2026-03-01", 1, 50, null),
    ];
    const coins = [{ coin: LINK, trades }];
    expect(frenchSaleDays(coins)).toEqual(["2026-02-01", "2026-03-01"]);
    const { sold, paid } = matchFrance(coins, () => null);
    expect(sold).toMatchObject([{ soldOn: "2026-03-01", costUsd: 10, gainUsd: 40 }]);
    expect(paid).toBe(0);
  });

  it("isn't taken for a swap, nor for a loss that is bought back", () => {
    const bitcoin = { ...LINK, contract: "btc" };
    const swapped = (spentAs: SpentAs | null) =>
      findSwaps([
        { coin: LINK, trades: [out("2025-05-01", 1, 50, spentAs)] },
        { coin: bitcoin, trades: [buy("2025-05-01", 1, 50)] },
      ]).length;
    expect([swapped(null), swapped("paid"), swapped("gift")]).toEqual([1, 0, 0]);
    const lost = (spentAs: SpentAs | null) =>
      findBuyBacks([
        buy("2025-01-01", 1, 90),
        out("2025-05-01", 1, 50, spentAs),
        buy("2025-05-09", 1, 50),
      ]).length;
    expect([lost(null), lost("gift")]).toEqual([1, 0]);
  });
});
