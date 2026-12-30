import type { MarketCoin, MarketTotals } from "@/lib/client-api";
import { listMoves } from "@/lib/famous";
import type { LatestMove } from "@/lib/famous-list";
import { logError } from "@/lib/log";
import { listMarket, storedMarket } from "@/lib/market";
import { findMovers } from "@/lib/market-movers";

const MOVERS = 10;
const LARGEST = 5;
const MOVES = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The market of the last 24 hours on one page. */
export interface Today {
  totals: MarketTotals | null;
  /** By market cap. */
  largest: MarketCoin[];
  gainers: MarketCoin[];
  losers: MarketCoin[];
  /** What famous wallets moved, the largest first. */
  moves: LatestMove[];
  fetchedAt: string;
}

async function sumUp(market: NonNullable<Awaited<ReturnType<typeof storedMarket>>>) {
  const { data, totals, fetchedAt } = market;
  // The page can do without these.
  const moves = await listMoves().catch((err) => {
    logError("[today] Moves failed:", err);
    return [];
  });
  const since = Date.now() - DAY_MS;
  return {
    totals,
    largest: data
      .filter((c) => c.marketCap !== null)
      .sort((a, b) => b.marketCap! - a.marketCap!)
      .slice(0, LARGEST),
    ...findMovers(data, MOVERS),
    moves: moves
      .filter((m) => new Date(m.createdAt).getTime() > since)
      .sort((a, b) => Math.abs(b.valueUsd) - Math.abs(a.valueUsd))
      .slice(0, MOVES),
    fetchedAt: new Date(fetchedAt).toISOString(),
  } satisfies Today;
}

export const readToday = async (): Promise<Today> => sumUp(await listMarket());

/** With what was fetched last, for a page that shouldn't wait. */
export async function storedToday(): Promise<Today | null> {
  const market = await storedMarket();
  return market && sumUp(market);
}
