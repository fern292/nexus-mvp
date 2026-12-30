import { expect, it } from "vitest";
import { followPlan } from "@/lib/buying-plan";
import { readRegularly, regularPath, timesAsMuch } from "@/lib/buying-regularly";

it("has an address for every question, and reads it back", () => {
  const { coin, ...asked } = {
    coin: "a&b",
    amount: 12.5,
    code: "EUR",
    every: "two-weeks" as const,
    years: 10,
  };
  const url = new URL(regularPath({ coin, ...asked }), "https://x.test");
  expect(url.pathname).toBe("/market/buying-regularly/a%26b");
  expect(readRegularly(Object.fromEntries(url.searchParams))).toEqual(asked);
  for (const wrong of [
    {},
    { amount: "0", currency: "XYZ", every: "day", years: "4" },
    { amount: ["1"], every: ["week"], years: ["5"] },
    { every: "toString", years: "05" },
  ]) {
    expect(readRegularly(wrong)).toEqual({});
  }
});

it("comes to so many times as much with so many times the money", () => {
  const days = ["2026-01-02", "2026-01-03"];
  const plan = (each: number) =>
    followPlan(days, each, (day) => (day === days[0] ? 1 : 2), { day: "2026-01-04", price: 4 })!;
  expect(timesAsMuch(plan(1), 100)).toEqual(plan(100));
});
