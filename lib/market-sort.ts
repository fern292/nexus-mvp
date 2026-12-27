import type { MarketCoin } from "@/lib/client-api";

export const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "price", label: "Price" },
  { key: "change1h", label: "1h %" },
  { key: "change24h", label: "24h %" },
  { key: "change7d", label: "7d %" },
  { key: "marketCap", label: "Market cap" },
  { key: "volume24h", label: "24h volume" },
  { key: "supply", label: "Circulating supply" },
] as const;

export type SortKey = (typeof COLUMNS)[number]["key"];
export interface Sort {
  key: SortKey;
  descending: boolean;
}

/** Names start at A, and numbers at the largest. Choosing the same column again turns it around. */
export const nextSort = (current: Sort, key: SortKey): Sort =>
  current.key === key
    ? { key, descending: !current.descending }
    : { key, descending: key !== "name" };

/** What isn't known comes last in either direction. */
export function sortCoins(coins: MarketCoin[], { key, descending }: Sort): MarketCoin[] {
  const way = descending ? -1 : 1;
  return [...coins].sort((a, b) => {
    if (key === "name") {
      return way * a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true });
    }
    const [x, y] = [a[key], b[key]];
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    return way * (x - y);
  });
}

/** Coins whose name, symbol or address has the text in it, an exact symbol or name first. */
export function searchCoins(coins: MarketCoin[], query: string): MarketCoin[] {
  const text = query.trim().toLowerCase();
  if (!text) return coins;
  const found = coins.filter((c) =>
    [c.name, c.symbol, c.contract].some((value) => value.toLowerCase().includes(text))
  );
  const isExact = (c: MarketCoin) =>
    c.symbol.toLowerCase() === text || c.name.toLowerCase() === text;
  return [...found.filter(isExact), ...found.filter((c) => !isExact(c))];
}
