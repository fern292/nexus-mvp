import { expect, it } from "vitest";
import { hasDrifted, readPercent, roundShares, toTarget } from "@/lib/target-mix";

it("works out what to buy or sell", () => {
  expect(toTarget({ valueUsd: 200 }, 50, 1000)).toBe(300);
  expect(toTarget({ valueUsd: 200 }, 0, 1000)).toBe(-200);
  expect([hasDrifted(24.9, 20), hasDrifted(25, 20), hasDrifted(15, 20)]).toEqual([
    false,
    true,
    true,
  ]);
});

it("rounds without changing the sum", () => {
  expect(roundShares([33.34, 33.33, 33.33])).toEqual([34, 33, 33]);
  expect(roundShares([99.6, 0.2, 0.2])).toEqual([100, 0, 0]);
  expect(roundShares([50.5, 49.5])).toEqual([51, 49]);
  expect(roundShares([])).toEqual([]);
  expect(roundShares([0, 0])).toEqual([0, 0]);
});

it("reads typed percents", () => {
  expect(["12.5", " 7,5 % ", "0", "", "101", "-1", "abc"].map(readPercent)).toEqual([
    12.5,
    7.5,
    0,
    undefined,
    null,
    null,
    null,
  ]);
});
