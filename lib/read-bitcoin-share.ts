import { ApiError } from "@/lib/api-error";
import {
  type BitcoinShare,
  SHARE_DAYS,
  shareOverTime,
  type ShareOfDays,
} from "@/lib/bitcoin-share";
import { BITCOIN, isCopy, type LargeCoin, readLargest, RECENT } from "@/lib/largest-coins";
import { logError } from "@/lib/log";
import { claim, readStored, save } from "@/lib/market-data";
import { listMarket } from "@/lib/market";
import { dailyMoves, daysBefore } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";

const KEY = "bitcoin-share";
const FRESH_MS = 60 * 60_000;
/** Without one of so many of the largest, the answer would be wrong. */
const NEEDED = 10;

async function workOut(): Promise<ShareOfDays> {
  const days = daysBefore(SHARE_DAYS);
  const recent = days.slice(-RECENT);
  // The market is read first, so that there are coins to ask about.
  const bitcoin = (await listMarket()).data.find((c) => c.contract === BITCOIN);
  if (!bitcoin?.price || !bitcoin.marketCap) throw new Error("Bitcoin has no price");
  const [prices, largest] = await Promise.all([
    getDailyPrices(BITCOIN, days),
    readLargest(days, recent),
  ]);
  if (largest.failed.some((place) => place < NEEDED)) {
    throw new Error("One of the largest coins couldn't be read");
  }
  const kept: LargeCoin[] = [];
  const own = { moves: dailyMoves(recent, prices) };
  for (const coin of largest.coins) if (!isCopy(coin, [own, ...kept])) kept.push(coin);
  const share = shareOverTime(
    days,
    { marketCap: bitcoin.marketCap, line: [...days.map((d) => prices.get(d)), bitcoin.price] },
    kept.flatMap(({ marketCap, price, prices: past }) =>
      marketCap && price ? [{ marketCap, line: [...days.map((d) => past.get(d)), price] }] : []
    )
  );
  if (!share) throw new Error("Too few prices to go by");
  return share;
}

/** What was worked out last, for a page that shouldn't wait. */
export async function storedShare(): Promise<BitcoinShare | null> {
  const [row, stored] = await Promise.all([
    prisma.marketData.findUnique({ where: { key: KEY } }),
    readStored(),
  ]);
  if (!row?.data || !row.fetchedAt) return null;
  return {
    ...(row.data as unknown as ShareOfDays),
    ofAll: stored?.totals?.bitcoin ?? null,
    fetchedAt: row.fetchedAt.getTime(),
  };
}

/** Bitcoin's part of the market over a year, worked out once an hour while someone looks. */
export async function readShare(): Promise<BitcoinShare> {
  let stored = await storedShare();
  if (stored && Date.now() - stored.fetchedAt < FRESH_MS) return stored;
  if (await claim(KEY)) {
    try {
      await save(KEY, await workOut());
      return (await storedShare())!;
    } catch (err) {
      logError("[bitcoin-share] Failed:", err);
    }
  } else {
    // Someone else is asking for the first time.
    for (let i = 0; !stored && i < 60; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      stored = await storedShare();
    }
  }
  if (stored) return stored;
  throw new ApiError(502, "This can't be worked out just now. Try again in a minute.");
}
