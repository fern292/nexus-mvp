import { expect, it } from "vitest";
import {
  addSplits,
  countAustralia,
  countGermany,
  isCounted,
  NO_GAINS,
  splitByAge,
  splitThisYear,
  spreadLotLoss,
} from "@/lib/lot-rules";
import { partWithMostLoss } from "@/lib/losses";

const split = (shortGains: number, shortLosses = 0, longGains = 0, longLosses = 0) => ({
  shortGains,
  shortLosses,
  longGains,
  longLosses,
});

it("adds up gains and losses by how long the coins were kept", () => {
  const lots = [
    { soldOn: "2026-06-30", gainUsd: 5, isLong: false },
    { soldOn: "2026-07-01", gainUsd: 10, isLong: false },
    { soldOn: "2026-08-01", gainUsd: -4, isLong: false },
    { soldOn: "2026-08-01", gainUsd: 30, isLong: true },
    { soldOn: "2026-08-01", gainUsd: null, isLong: null },
  ];
  expect(splitByAge(lots)).toEqual(split(15, 4, 30));
  expect(splitThisYear(lots, "2026-12-30", "australia")).toEqual(split(10, 4, 30));
  expect(splitThisYear(lots, "2026-12-30", "germany")).toEqual(split(15, 4, 30));
  expect(addSplits(split(1, 2, 3, 4), split(10, 20, 30, 40))).toEqual(split(11, 22, 33, 44));
});

it("taxes nothing under the German limit, and all from it on", () => {
  expect(countGermany(split(1100, 100.01, 5000), 2026)).toMatchObject({ net: 999.99, taxed: 0 });
  expect(countGermany(split(1100, 100, 5000, 200), 2026)).toEqual({
    net: 1000,
    free: 4800,
    limit: 1000,
    taxed: 1000,
  });
  // The limit was lower until 2023.
  expect(countGermany(split(700), 2023).taxed).toBe(700);
  expect(countGermany(split(700), 2024).taxed).toBe(0);
  // A loss on coins kept for longer doesn't help.
  expect(countGermany(split(1500, 0, 0, 1000), 2026).taxed).toBe(1500);
  expect(countGermany(split(0, 300), 2026)).toMatchObject({ net: -300, taxed: 0 });
});

it("takes losses off before the Australian discount, where they help most", () => {
  expect(countAustralia(split(0, 0, 1000))).toEqual({ discount: 500, taxed: 500, later: 0 });
  // 100 come off the gain without a discount, and the other 200 off the one with it.
  expect(countAustralia(split(100, 0, 1000, 300))).toEqual({ discount: 400, taxed: 400, later: 0 });
  expect(countAustralia(split(100, 500))).toEqual({ discount: 0, taxed: 0, later: 400 });
  expect(countAustralia(NO_GAINS)).toEqual({ discount: 0, taxed: 0, later: 0 });
});

it("says how far a loss would go", () => {
  // From 1,500, all of it taxed, to 900, which is under the limit.
  expect(spreadLotLoss(600, split(1500), 2026, "germany")).toEqual({
    againstGains: 600,
    counts: 1500,
    later: 0,
  });
  expect(spreadLotLoss(600, split(500, 0, 9000), 2026, "germany")).toEqual({
    againstGains: 500,
    counts: 0,
    later: 100,
  });
  expect(spreadLotLoss(600, split(200, 0, 1000), 2026, "australia")).toEqual({
    againstGains: 600,
    counts: 400,
    later: 0,
  });
});

it("looks only for losses that count in Germany", () => {
  expect(isCounted("2025-12-30", "2026-12-30", "germany")).toBe(true);
  expect(isCounted("2025-12-29", "2026-12-30", "germany")).toBe(false);
  expect(isCounted("2020-01-01", "2026-12-30", "australia")).toBe(true);
  const counts = (day: string) => isCounted(day, "2026-12-30", "germany");
  const lots = (first: number, second: number) => ({
    coin: "X",
    held: 20,
    price: 15,
    lots: [
      { boughtOn: "2024-01-01", amount: 10, each: first },
      { boughtOn: "2026-06-01", amount: 10, each: second },
    ],
  });
  // An old loss is worth nothing, and an old gain isn't in the way of a new loss.
  expect(partWithMostLoss(lots(25, 5), counts)).toBe(0);
  expect(partWithMostLoss(lots(1, 25), counts)).toBe(1);
});
