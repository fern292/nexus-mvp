import { describe, expect, it } from "vitest";
import { compareCoins } from "@/lib/compare-coins";

const day = (n: number) => `2026-03-${String(n).padStart(2, "0")}T00:00:00.000Z`;
const line = (...prices: Array<[number, number]>) =>
  prices.map(([n, usd]) => ({ at: day(n), usd }));

describe("compareCoins", () => {
  it("starts both at zero, and fills in the prices between two known ones", () => {
    const points = compareCoins(line([1, 100], [3, 200]), line([1, 0.01], [2, 0.02], [3, 0.005]));
    expect(points?.map((p) => p.at)).toEqual([1, 2, 3].map((n) => new Date(day(n)).getTime()));
    expect(points?.map((p) => Math.round(p.a))).toEqual([0, 50, 100]);
    expect(points?.map((p) => Math.round(p.b))).toEqual([0, 100, -50]);
  });

  it("starts where the younger coin does", () => {
    const points = compareCoins(line([1, 1], [5, 5]), line([3, 10], [5, 20]));
    expect(points?.[0]).toEqual({ at: new Date(day(3)).getTime(), a: 0, b: 0 });
    // From 3 to 5, and not from 1.
    expect(points?.at(-1)?.a).toBeCloseTo(66.67, 1);
    expect(points?.at(-1)?.b).toBeCloseTo(100);
  });

  it("says so when there is nothing to compare", () => {
    expect(compareCoins([], line([1, 1], [2, 2]))).toBeNull();
    expect(compareCoins(line([1, 1], [2, 1]), line([2, 1], [3, 1]))).toBeNull();
    expect(compareCoins(line([1, 0], [2, 0]), line([1, 1], [2, 1]))).toBeNull();
  });
});
