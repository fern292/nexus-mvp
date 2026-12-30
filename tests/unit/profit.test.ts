import { expect, it } from "vitest";
import { profitPath, readProfit, workOutProfit } from "@/lib/profit";

const trade = { amount: 1000, buy: 50, sell: 100, buyFee: 1, sellFee: 2 };

it("takes both fees off, and adds up", () => {
  const { coins, back, fees, profit, percent, breakEven } = workOutProfit(trade);
  expect(coins).toBeCloseTo(19.8);
  expect(back).toBeCloseTo(1940.4);
  expect(fees).toBeCloseTo(10 + 39.6);
  expect(profit).toBeCloseTo(940.4);
  expect(percent).toBeCloseTo(94.04);
  // What the coins were sold for is what was paid, plus the profit, plus the fees, less the first fee.
  expect(1000 + profit + fees).toBeCloseTo(19.8 * 100 + 10);
  expect(workOutProfit({ ...trade, sell: breakEven }).profit).toBeCloseTo(0);
});

it("is simply the change in price without fees", () => {
  const free = workOutProfit({ ...trade, buyFee: 0, sellFee: 0, sell: 40 });
  expect(free).toMatchObject({ fees: 0, breakEven: 50 });
  expect(free.percent).toBeCloseTo(-20);
});

it("has an address for every calculation, and reads it back", () => {
  const asked = {
    amount: 12.5,
    code: "EUR",
    buy: 0.0000001234,
    sell: 1e6,
    buyFee: 0,
    sellFee: 1.5,
  };
  const url = new URL(profitPath(asked), "https://x.test");
  expect(url.pathname).toBe("/market/profit");
  expect(url.search).not.toContain("e-");
  expect(readProfit(Object.fromEntries(url.searchParams))).toEqual(asked);
  expect(profitPath({ code: "USD", buy: 3 })).toBe("/market/profit?currency=USD&buy=3");
  expect(
    readProfit({ amount: "-1", buy: "0", sell: ["2"], buyFee: "100", sellFee: "x", currency: "?" })
  ).toEqual({});
});
