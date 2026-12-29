import { expect, it } from "vitest";
import type { MarketCoin } from "@/lib/client-api";
import { formatUsdShort } from "@/lib/format";
import { describeMood, findMovers } from "@/lib/market-movers";
import { nextSort, searchCoins, sortCoins } from "@/lib/market-sort";

const coin = (name: string, symbol: string, price: number | null): MarketCoin => ({
  id: name.toLowerCase(),
  contract: `coingecko:${name.toLowerCase()}`,
  symbol,
  name,
  price,
  isTop: true,
  rank: null,
  marketCap: null,
  volume24h: null,
  supply: null,
  change1h: null,
  change24h: null,
  change7d: null,
});
const coins = [coin("beta", "B", 2), coin("Alpha", "A", null), coin("Gamma", "BET", 10)];
const names = (list: MarketCoin[]) => list.map((c) => c.name);

it("sorts names without minding capitals, and leaves unknown numbers last both ways", () => {
  const sorted = (key: "name" | "price", descending: boolean) =>
    names(sortCoins(coins, { key, descending }));
  expect(sorted("name", false)).toEqual(["Alpha", "beta", "Gamma"]);
  expect(sorted("price", true)).toEqual(["Gamma", "beta", "Alpha"]);
  expect(sorted("price", false)).toEqual(["beta", "Gamma", "Alpha"]);
});

it("starts numbers at the top, names at A, and turns around the second time", () => {
  const byPrice = nextSort({ key: "name", descending: false }, "price");
  expect(byPrice).toEqual({ key: "price", descending: true });
  expect(nextSort(byPrice, "price")).toEqual({ key: "price", descending: false });
  expect(nextSort(byPrice, "name")).toEqual({ key: "name", descending: false });
});

it("finds a coin by name, symbol or contract, the exact one first", () => {
  expect(names(searchCoins(coins, "bet"))).toEqual(["Gamma", "beta"]);
  expect(names(searchCoins(coins, "coingecko:alpha"))).toEqual(["Alpha"]);
  expect(searchCoins(coins, " ")).toHaveLength(3);
});

it("shortens large amounts only", () => {
  expect(formatUsdShort(992_821_543_011)).toBe("$992.82B");
  expect(formatUsdShort(950.5)).toBe("$950.50");
  expect(formatUsdShort(null)).toBe("—");
});

it("finds what moved the most, leaving out coins that hardly trade", () => {
  const moved = (name: string, change24h: number | null, volume24h: number) => ({
    ...coin(name, name, 1),
    change24h,
    volume24h,
  });
  const { gainers, losers } = findMovers(
    [
      moved("Up", 5, 2e6),
      moved("Tiny", 9000, 10),
      moved("Down", -8, 2e6),
      moved("Higher", 12, 2e6),
      moved("Lower", -20, 2e6),
      moved("Still", 0, 2e6),
      moved("Unknown", null, 2e6),
    ],
    5
  );
  expect(names(gainers)).toEqual(["Higher", "Up"]);
  expect(names(losers)).toEqual(["Lower", "Down"]);
});

it("puts the market's mood in words", () => {
  expect([18, 40, 50, 70, 90].map(describeMood)).toEqual([
    "Extreme fear",
    "Fear",
    "Neutral",
    "Greed",
    "Extreme greed",
  ]);
});
