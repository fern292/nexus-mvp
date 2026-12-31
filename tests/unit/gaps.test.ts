import { expect, it } from "vitest";
import { findGaps, type Recorded } from "@/lib/gaps";
import type { Purchase } from "@/lib/position";

let count = 0;
const trade = (kind: Purchase["kind"], boughtOn: string, amount: number, paidUsd: number) => ({
  id: String(++count),
  kind,
  boughtOn,
  amount,
  paidUsd,
});
const coin = (name: string, rest: Partial<Recorded>): Recorded => ({
  coin: { contract: name, id: null, symbol: name, name },
  held: 0,
  price: 10,
  trades: [],
  isDanger: false,
  ...rest,
});
const found = (coins: Recorded[]) =>
  findGaps(coins).gaps.map((g) => [g.kind, g.coin.name, g.amount]);

it("finds nothing when everything is written down", () => {
  const trades = [trade("BUY", "2025-01-01", 3, 30), trade("SELL", "2025-02-01", 1, 12)];
  expect(findGaps([coin("A", { held: 2, trades })])).toEqual({ gaps: [], leftOut: 0 });
});

it("finds each kind, with the most money first and what can be right last", () => {
  expect(
    found([
      coin("GIFT", { held: 900, trades: [trade("BUY", "2025-01-01", 900, 0)] }),
      coin("COST", { held: 5 }),
      coin("PART", { held: 5, trades: [trade("BUY", "2025-01-01", 3, 30)] }),
      coin("GONE", { held: 1, trades: [trade("BUY", "2025-01-01", 50, 30)] }),
      coin("SOLD", { trades: [trade("SELL", "2025-01-01", 7, 30)] }),
    ])
  ).toEqual([
    ["missing", "GONE", 49],
    ["sold", "SOLD", 7],
    ["cost", "COST", 5],
    ["cost", "PART", 2],
    ["free", "GIFT", 900],
  ]);
});

it("leaves out small change, scams and coins nobody prices, and counts them", () => {
  const { gaps, leftOut } = findGaps([
    coin("DUST", { held: 0.05 }),
    coin("SCAM", { held: 5000, isDanger: true }),
    coin("ODD", { held: 5000, price: null }),
  ]);
  expect(gaps).toEqual([]);
  expect(leftOut).toBe(3);
});

it("doesn't ask about rewards, which cost nothing by nature", () => {
  const reward = { ...trade("BUY", "2025-01-01", 2, 0), isReward: true };
  expect(found([coin("A", { held: 2, trades: [reward] })])).toEqual([]);
});

it("still says so for a coin that is gone and has no price here", () => {
  const trades = [trade("SELL", "2025-01-01", 7, 30)];
  expect(found([coin("A", { price: null, trades })])).toEqual([["sold", "A", 7]]);
});
