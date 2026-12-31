import type { SheetPlace } from "@/lib/family-sheet";

export const WHERE_KEPT = "/portfolio/where-kept";

/** Who has the keys. In English, which is also the key of each translation. */
export const KEEPERS = {
  exchange: "At an exchange",
  app: "In a wallet app of my own",
  device: "On a device of my own, such as a Ledger",
} as const;
export type Keeper = keyof typeof KEEPERS;

export const isKeeper = (value: unknown): value is Keeper =>
  typeof value === "string" && Object.hasOwn(KEEPERS, value);

export interface KeptPlace extends SheetPlace {
  /** Null until someone says so. */
  keeper: Keeper | null;
}

export interface KeptShare {
  usd: number;
  /** Of everything with a price, in percent. */
  percent: number;
}

/** How much is where, and what would be gone if one exchange failed. The largest exchange is first. */
export function workOutKept(places: Array<Pick<KeptPlace, "id" | "name" | "keeper" | "totalUsd">>) {
  const totalUsd = places.reduce((sum, p) => sum + p.totalUsd, 0);
  const shareOf = (some: typeof places): KeptShare => {
    const usd = some.reduce((sum, p) => sum + p.totalUsd, 0);
    return { usd, percent: totalUsd > 0 ? (usd / totalUsd) * 100 : 0 };
  };
  const at = (keeper: Keeper | null) => shareOf(places.filter((p) => p.keeper === keeper));
  const atExchange = places.filter((p) => p.keeper === "exchange");
  // Two portfolios can be at one exchange, but only names can tell. Those without one stay apart.
  const byName = Map.groupBy(atExchange, (p) => p.name?.trim().toLowerCase() ?? p.id);
  return {
    totalUsd,
    exchange: at("exchange"),
    app: at("app"),
    device: at("device"),
    unsaid: at(null),
    exchanges: [...byName.values()]
      .map((some) => ({ id: some[0].id, name: some[0].name, ...shareOf(some) }))
      .sort((a, b) => b.usd - a.usd),
  };
}
