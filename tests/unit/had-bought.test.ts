import { describe, expect, it } from "vitest";
import {
  daysBetween,
  followPurchase,
  isPastDay,
  questionPath,
  readQuestion,
  yearsBefore,
} from "@/lib/had-bought";

const TODAY = "2026-12-30";

describe("what if I had bought", () => {
  it("has an address for every question, and reads it back", () => {
    const asked = { coin: "a&b", amount: 1500.5, code: "EUR", day: "2021-01-31" };
    const url = new URL(questionPath(asked), "https://x.test");
    expect(url.pathname).toBe("/market/what-if/a%26b");
    const { coin, ...rest } = asked;
    expect(coin).toBe("a&b");
    expect(readQuestion(Object.fromEntries(url.searchParams), TODAY)).toEqual(rest);
    for (const wrong of [
      {},
      { amount: "0", currency: "XYZ", day: "2021-02-30" },
      { amount: "-5", currency: "eur", day: "2027-01-01" },
      { amount: ["1", "2"], currency: ["EUR"], day: ["2021-01-31"] },
      { amount: "1.2.3", day: "2008-12-31" },
      { amount: "9".repeat(20), day: "yesterday" },
    ]) {
      expect(readQuestion(wrong, TODAY)).toEqual({});
    }
  });

  it("knows which days were there", () => {
    expect(isPastDay(TODAY, TODAY)).toBe(true);
    expect(isPastDay("2026-12-31", TODAY)).toBe(false);
    expect(isPastDay("0021-01-31", TODAY)).toBe(false);
    expect(yearsBefore(TODAY, 5)).toBe("2021-12-30");
    expect(yearsBefore("2028-02-29", 1)).toBe("2027-02-28");
    expect(yearsBefore("2028-02-29", 4)).toBe("2024-02-29");
  });

  it("takes days evenly apart, without the last one", () => {
    expect(daysBetween("2026-12-28", TODAY)).toEqual(["2026-12-28", "2026-12-29"]);
    expect(daysBetween(TODAY, TODAY)).toEqual([]);
    const many = daysBetween("2009-01-03", TODAY);
    expect(many[0]).toBe("2009-01-03");
    expect(many.length).toBeLessThanOrEqual(60);
    expect(many.at(-1)! < TODAY).toBe(true);
  });

  it("counts in the currency that was paid, at the rates of then and now", () => {
    const result = followPurchase(
      {
        then: { day: "2020-01-01", usd: 10, perUsd: 0.5 },
        now: { day: TODAY, usd: 40, perUsd: 1 },
        between: [{ day: "2020-01-01", usd: 10, perUsd: 0.5 }],
      },
      100
    );
    // 100 was $200 then, which bought 20 coins. They are $800 now, and as many in this currency.
    expect(result).toMatchObject({ coins: 20, each: 5, worth: 800, gain: 700, percent: 700 });
    expect(result.points).toEqual([
      { at: "2020-01-01", worth: 100 },
      { at: TODAY, worth: 800 },
    ]);
  });
});
