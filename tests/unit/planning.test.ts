import { describe, expect, it } from "vitest";
import { shareOverTime, whichWay } from "@/lib/bitcoin-share";
import { buyMore, untilEven } from "@/lib/buy-more";
import { monthsPaid, mostMonthly, otherCourses } from "@/lib/live-off";
import { findNames, NAMES } from "@/lib/new-names";
import { fileName } from "@/lib/price-file";

describe("buying more", () => {
  it("has a new average price", () => {
    // 10 coins for $100 each, and 10 more for $50 each.
    const { bought, averageUsd } = buyMore({ known: 10, costUsd: 1000 }, 500, 50);
    expect([bought, averageUsd]).toEqual([10, 75]);
    expect(untilEven(averageUsd, 50)).toBeCloseTo(50);
    expect(untilEven(40, 50)).toBeCloseTo(-20);
  });
});

describe("living off coins", () => {
  const plan = { worth: 12_000, monthly: 1000, growth: 0, inflation: 0 };

  it("counts the months that are paid for", () => {
    expect(monthsPaid(plan)).toBe(12);
    expect(monthsPaid({ ...plan, worth: 999 })).toBe(0);
    expect(monthsPaid({ ...plan, worth: 24_000, inflation: 10 })).toBe(22);
    expect(monthsPaid({ ...plan, growth: 20 })).toBe(13);
    expect(monthsPaid({ ...plan, worth: 1e6, growth: 10 })).toBeNull();
  });

  it("suggests an amount that lasts just as long as it should", () => {
    for (const [growth, inflation] of [
      [0, 0],
      [5, 3],
      [-10, 3],
    ]) {
      const own = { worth: 100_000, growth, inflation };
      expect(monthsPaid({ ...own, monthly: mostMonthly(own) })).toBe(360);
      expect(monthsPaid({ ...own, monthly: mostMonthly(own) * 1.001 })).toBeLessThan(360);
    }
  });

  it("lasts shorter when prices fall", () => {
    const [halved, , falling] = otherCourses({ ...plan, growth: 5 });
    expect(monthsPaid(halved.plan)).toBe(6);
    expect(monthsPaid(falling.plan)).toBeLessThan(12);
  });
});

describe("Bitcoin's share", () => {
  const days = Array.from({ length: 365 }, (_, i) =>
    new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)
  );
  const flat = (usd: number) => Array.from({ length: 366 }, () => usd);
  const bitcoin = { marketCap: 600, line: flat(6) };

  it("goes by how prices moved", () => {
    // The other one doubled 60 days ago, so it was worth 200 before.
    const line = flat(2).map((p, i) => (i < 306 ? p : 4));
    const share = shareOverTime(days, bitcoin, [{ marketCap: 400, line }])!;
    expect(share.now).toBeCloseTo(60);
    expect(share.past[0]).toEqual({ day: "2026-01-01", share: 75 });
    expect(share.better.map((b) => b.count)).toEqual([0, 1, 1]);
    expect(whichWay(share)).toBe("smaller");
  });

  it("leaves out new coins and fills in single days", () => {
    const isNew = flat(1).map((p, i) => (i < 100 ? undefined : p));
    const hasGap = flat(1).map((p, i) => (i === 0 || i === 200 ? undefined : p));
    const share = shareOverTime(days, bitcoin, [
      { marketCap: 900, line: isNew },
      { marketCap: 400, line: hasGap },
    ])!;
    expect(share.others).toBe(1);
    expect(new Set(share.past.map((p) => p.share))).toEqual(new Set([60]));
    expect(whichWay(share)).toBe("same");
    expect(shareOverTime(days, bitcoin, [{ marketCap: 900, line: isNew }])).toBeNull();
  });
});

describe("coins with a new name", () => {
  it("finds them by the old and the new one", () => {
    expect(findNames("matic").map((n) => n.id)).toEqual(["matic"]);
    expect(findNames(" SONIC ").map((n) => n.id)).toEqual(["ftm"]);
    expect(findNames("enj").map((n) => n.id)).toEqual(["enj", "efi"]);
    expect(findNames("bitcoin")).toEqual([]);
    expect(findNames("")).toHaveLength(NAMES.length);
  });

  it("has one of each, the latest first, with a safe link", () => {
    expect(new Set(NAMES.map((n) => n.id)).size).toBe(NAMES.length);
    const years = NAMES.map((n) => n.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    for (const { source } of NAMES) expect(source).toMatch(/^https:\/\//);
  });
});

it("names a file after any coin", () => {
  expect([fileName("BTC"), fileName("USD₮0"), fileName('"../'), fileName("币")]).toEqual([
    "btc",
    "usd-0",
    "coin",
    "coin",
  ]);
});
