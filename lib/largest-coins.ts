import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { type MarketCoin, marketCoins } from "@/lib/market-data";
import { alike, dailyMoves } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";
import { staysAtOne } from "@/lib/stable-alerts";
import { COIN_PREFIX } from "@/lib/tokens";

export const BITCOIN = `${COIN_PREFIX}bitcoin`;
/** More than are needed, as stablecoins and copies of other coins are left out. */
const ASKED = 45;
const AT_ONCE = 6;
const TIME_MS = 25_000;
/** Coins that move this much alike are one coin in two forms, such as staked ether. */
const COPY = 0.99;
/** Days to tell those two by. */
export const RECENT = 180;
const ENOUGH = 0.8;

export interface LargeCoin extends Pick<MarketCoin, "contract" | "price" | "marketCap"> {
  prices: Map<string, number>;
  moves: Array<number | null>;
}

export const isCopy = (
  { moves }: Pick<LargeCoin, "moves">,
  others: Array<Pick<LargeCoin, "moves">>
) => others.some((o) => (alike(o.moves, moves) ?? 0) >= COPY);

/**
 * The largest coins after Bitcoin that move by themselves, with their price on each of the days.
 * `failed` says which ones couldn't be asked about, the largest first.
 */
export async function readLargest(days: string[], recent: string[]) {
  const market = (await marketCoins())
    .filter((c) => c.isTop && c.rank !== null && c.contract !== BITCOIN)
    .sort((a, b) => a.rank! - b.rank!)
    .slice(0, ASKED);
  const found = new Map<string, Map<string, number>>();
  await inParallel(market, AT_ONCE, Date.now() + TIME_MS, async ({ contract }) => {
    try {
      found.set(contract, await getDailyPrices(contract, days));
    } catch (err) {
      // The others are enough to go by.
      logError("[largest-coins] Past prices failed:", err);
    }
  });
  const coins = market.flatMap(({ contract, price, marketCap }): LargeCoin[] => {
    const prices = found.get(contract);
    const known = recent.flatMap((day) => prices?.get(day) ?? []);
    // One that is new, or whose past nobody knows, says nothing about the market.
    if (!prices || known.length < RECENT * ENOUGH || staysAtOne(known)) return [];
    return [{ contract, price, marketCap, prices, moves: dailyMoves(recent, prices) }];
  });
  return { coins, failed: market.flatMap((c, i) => (found.has(c.contract) ? [] : [i])) };
}
