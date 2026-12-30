import { storedCategory } from "@/lib/category-coins";
import { listMarket, storedMarket } from "@/lib/market";
import { readHighs } from "@/lib/market-data";
import { RECORD_COINS, type RecordList } from "@/lib/record-list";

type Market = NonNullable<Awaited<ReturnType<typeof storedMarket>>>;
/** They are meant to stay where they are, and are made and destroyed as people need them. */
export const STABLE = "stablecoins";

/** The largest coins without the stable ones, the largest first. */
export function largestUnstable(coins: Market["data"], stable: string[]) {
  const leftOut = new Set(stable);
  return coins
    .filter((c) => c.marketCap !== null && c.id !== null && !leftOut.has(c.id))
    .sort((a, b) => b.marketCap! - a.marketCap!)
    .slice(0, RECORD_COINS);
}

async function pick({ data, fetchedAt }: Market, stable: string[]): Promise<RecordList> {
  const highs = await readHighs();
  const coins = largestUnstable(data, stable).flatMap(({ id, contract, symbol, name, price }) => {
    const known = highs[id!];
    if (!known || price === null) return [];
    // The records are read once an hour, and a price can pass one in between.
    const isNew = price > known.high;
    const high = isNew ? price : known.high;
    const highAt = isNew ? new Date(fetchedAt).toISOString() : known.at;
    return [{ id: id!, contract, symbol, name, price, high, highAt }];
  });
  return { data: coins, fetchedAt };
}

/**
 * How far the largest coins are below their record. The scheduled job keeps the list of stablecoins,
 * so nobody has to wait for it here.
 */
export const listRecords = async (): Promise<RecordList> =>
  pick(await listMarket(), (await storedCategory(STABLE)) ?? []);

/** With what was fetched last, for a page that shouldn't wait. */
export async function storedRecords(): Promise<RecordList | null> {
  const [market, stable] = await Promise.all([storedMarket(), storedCategory(STABLE)]);
  if (!market) return null;
  const list = await pick(market, stable ?? []);
  return list.data.length > 0 ? list : null;
}
