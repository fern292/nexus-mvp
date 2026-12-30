import { readCategory } from "@/lib/category-coins";
import { listMarket, storedMarket } from "@/lib/market";
import { DOLLAR_COINS } from "@/lib/market-categories";
import { readTrends } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import type { StableCoins } from "@/lib/stable-list";

type Market = NonNullable<Awaited<ReturnType<typeof storedMarket>>>;

async function pick({ data, fetchedAt }: Market, ids: string[]): Promise<StableCoins> {
  const [wanted, trends] = [new Set(ids), await readTrends()];
  const coins = data.flatMap(({ id, contract, symbol, name, marketCap, price }) => {
    if (!id || price === null || !wanted.has(id)) return [];
    const week = trends[id];
    const lowest = week ? Math.min(...week, price) : null;
    return [{ id, contract, symbol, name, marketCap, price, lowest }];
  });
  coins.sort((a, b) => (b.marketCap ?? 0) - (a.marketCap ?? 0));
  return { data: coins, fetchedAt };
}

/** The coins among the thousand largest that are meant to be worth a dollar, the largest first. */
export async function listStablecoins(): Promise<StableCoins> {
  // One after the other, as the price service only answers a few times a minute.
  const market = await listMarket();
  return pick(market, await readCategory(DOLLAR_COINS));
}

/** With what was fetched last, for a page that shouldn't wait. */
export async function storedStablecoins(): Promise<StableCoins | null> {
  const [market, row] = await Promise.all([
    storedMarket(),
    prisma.marketData.findUnique({ where: { key: `category:${DOLLAR_COINS}` } }),
  ]);
  return market && row?.data ? pick(market, row.data as unknown as string[]) : null;
}
