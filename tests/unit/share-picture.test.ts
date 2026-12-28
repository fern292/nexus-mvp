import { expect, it } from "vitest";
import { pickBest } from "@/lib/share-picture";

const coin = (symbol: string | null, change24h: number | null, gainPercent: number | null) => ({
  symbol,
  valueUsd: 100,
  change24h,
  gain: gainPercent === null ? null : { gainPercent },
});

it("names the three that rose the most, and nothing that fell", () => {
  const coins = [
    coin("ETH", 2, 50),
    coin("BTC", -1, 80),
    coin("LINK", 4, null),
    coin("UNI", 1, -5),
    coin("SOL", 9, 10),
    coin(null, 99, 99),
    { ...coin("GONE", 50, 50), valueUsd: null },
  ];
  expect(pickBest(coins, "bought").map((c) => c.symbol)).toEqual(["BTC", "ETH", "SOL"]);
  expect(pickBest(coins, "day").map((c) => c.symbol)).toEqual(["SOL", "LINK", "ETH"]);
  expect(pickBest([coin("ETH", -2, null)], "day")).toEqual([]);
});
