import { storedCategory } from "@/lib/category-coins";
import { listMarket, storedMarket } from "@/lib/market";
import { type MarketSupplies, readSupplies } from "@/lib/market-data";
import { largestUnstable, STABLE } from "@/lib/records";
import type { SupplyCoin, SupplyList } from "@/lib/supply-list";

type Market = NonNullable<Awaited<ReturnType<typeof storedMarket>>>;

/** Which number a coin is on its way to. Some services count a few more now than there are. */
export function endOf(now: number, { total, max }: MarketSupplies[string]) {
  const end = Math.max(now, max ?? total ?? now);
  const locked = Math.min(total ?? now, end) - now;
  return { end, hasLimit: max !== null, isLocked: locked > 0 && locked >= (end - now) / 2 };
}

async function pick({ data, fetchedAt }: Market, stable: string[]): Promise<SupplyList> {
  const supplies = await readSupplies();
  const coins = largestUnstable(data, stable).flatMap((coin): SupplyCoin[] => {
    const { id, contract, symbol, name, price, supply } = coin;
    const known = supplies[id!];
    if (!known || price === null || !supply) return [];
    return [{ id: id!, contract, symbol, name, price, now: supply, ...endOf(supply, known) }];
  });
  return { data: coins, fetchedAt };
}

/** How many of the largest coins are still to come. */
export const listSupplies = async (): Promise<SupplyList> =>
  pick(await listMarket(), (await storedCategory(STABLE)) ?? []);

/** With what was fetched last, for a page that shouldn't wait. */
export async function storedSupplies(): Promise<SupplyList | null> {
  const [market, stable] = await Promise.all([storedMarket(), storedCategory(STABLE)]);
  if (!market) return null;
  const list = await pick(market, stable ?? []);
  return list.data.length > 0 ? list : null;
}
