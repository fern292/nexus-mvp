import { expect, it } from "vitest";
import { compareCoin } from "@/lib/compare";
import { readIndex } from "@/lib/index-prices";
import type { Purchase } from "@/lib/position";

const trade = (kind: Purchase["kind"], boughtOn: string, amount: number, paidUsd: number) => ({
  id: `${kind} ${boughtOn}`,
  kind,
  boughtOn,
  amount,
  paidUsd,
});
const costs: Record<string, number> = { "2025-01-01": 100, "2025-02-01": 200, "2025-03-01": 400 };
const bitcoin = { on: (day: string) => costs[day] ?? null, now: 300 };

it("puts the same dollars in Bitcoin on the same days", () => {
  // $100 buys 1 BTC and $200 another, so $300 became $600.
  const trades = [trade("BUY", "2025-02-01", 5, 200), trade("BUY", "2025-01-01", 5, 100)];
  expect(compareCoin(trades, 10, 50, bitcoin)).toEqual({
    paidUsd: 300,
    gainUsd: 200,
    otherGainUsd: 300,
    rewardsUsd: 0,
  });
});

it("sells the same part on the same day", () => {
  const trades = [trade("SELL", "2025-03-01", 5, 90), trade("BUY", "2025-01-01", 10, 100)];
  // Half a BTC sold for $200 and half still there for $150.
  expect(compareCoin(trades, 5, 20, bitcoin)).toMatchObject({
    paidUsd: 100,
    gainUsd: 90,
    otherGainUsd: 250,
  });
  expect(compareCoin(trades, 0, null, bitcoin)).toMatchObject({
    paidUsd: 50,
    gainUsd: 40,
    otherGainUsd: 150,
  });
});

it("is even for Bitcoin itself", () => {
  const trades = [trade("BUY", "2025-01-01", 2, 200), trade("SELL", "2025-02-01", 1, 200)];
  const result = compareCoin(trades, 1, 300, bitcoin)!;
  expect(result.gainUsd).toBeCloseTo(result.otherGainUsd);
});

it("counts a reward for the coin, and nothing for Bitcoin", () => {
  const trades = [
    trade("BUY", "2025-01-01", 1, 100),
    { ...trade("BUY", "2025-02-01", 1, 60), isReward: true },
  ];
  expect(compareCoin(trades, 2, 100, bitcoin)).toEqual({
    paidUsd: 100,
    gainUsd: 100,
    otherGainUsd: 200,
    rewardsUsd: 60,
  });
});

it("only counts what purchases explain", () => {
  const trades = [trade("BUY", "2025-01-01", 4, 100), trade("SELL", "2025-02-01", 8, 400)];
  expect(compareCoin(trades, 9, 5, bitcoin)).toMatchObject({ paidUsd: 100, gainUsd: 100 });
  // Two of the four are gone without a word.
  expect(compareCoin(trades.slice(0, 1), 2, 30, bitcoin)).toMatchObject({
    paidUsd: 50,
    gainUsd: 10,
  });
  expect(compareCoin([trade("SELL", "2025-02-01", 8, 400)], 0, 5, bitcoin)).toBeNull();
  expect(compareCoin([trade("BUY", "2010-01-01", 8, 400)], 8, 5, bitcoin)).toBeNull();
  expect(compareCoin(trades.slice(0, 1), 4, null, bitcoin)).toBeNull();
});

it("reads an index, with the last close for days without trading", () => {
  const index = readIndex([
    { date: "2026-11-25", value: "7000" },
    { date: "2026-11-26", value: "." },
    { date: "2026-11-27", value: "7100" },
  ])!;
  expect(index.now).toBe(7100);
  expect(["2026-11-25", "2026-11-26", "2026-11-29", "2026-11-24"].map(index.on)).toEqual([
    7000,
    7000,
    7100,
    null,
  ]);
  expect(readIndex([])).toBeNull();
});
