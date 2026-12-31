import { ApiError } from "@/lib/api-error";
import { readTip } from "@/lib/bitcoin-network";
import { rewardAt } from "@/lib/halving";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import type { MiningNow } from "@/lib/mining";
import { type DayAnswer, pastDays } from "@/lib/on-this-day";
import { getDailyPrices, getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { COIN_PREFIX } from "@/lib/tokens";

const BITCOIN = `${COIN_PREFIX}bitcoin`;
const KEY = "mining";
/** It only changes every two weeks. */
const FRESH_MS = 60 * 60_000;

type Kept = Pick<MiningNow, "difficulty" | "reward">;

async function readPrice(): Promise<number> {
  const price = (await getPrices([BITCOIN])).get(BITCOIN)?.usd;
  if (!price) throw new Error("There is no price for Bitcoin");
  return price;
}

async function readDifficulty(): Promise<Kept> {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  const kept = (row?.data as unknown as Kept | null | undefined) ?? null;
  if (kept && Date.now() - (row?.fetchedAt?.getTime() ?? 0) < FRESH_MS) return kept;
  // With nothing kept there is nobody to wait for, as asking again does no harm.
  if (!(await claim(KEY)) && kept) return kept;
  try {
    const { difficulty, height } = await readTip();
    if (!difficulty) throw new Error("The Bitcoin service named no difficulty");
    const found = { difficulty, reward: rewardAt(height) };
    await save(KEY, found);
    return found;
  } catch (err) {
    if (!kept) throw err;
    logError("[mining] Failed:", err);
    return kept;
  }
}

/** What someone needs to work out whether mining pays. */
export async function readMining(): Promise<MiningNow> {
  try {
    const [network, priceUsd] = await Promise.all([readDifficulty(), readPrice()]);
    return { ...network, priceUsd };
  } catch (err) {
    logError("[mining] Failed:", err);
    throw new ApiError(502, "Bitcoin's network can't be read just now. Try again in a minute.");
  }
}

/** What Bitcoin cost on a day of the year, such as 03-12, in each year. */
export async function readOnThisDay(monthDay: string): Promise<DayAnswer> {
  const days = pastDays(monthDay, new Date().toISOString().slice(0, 10));
  try {
    const [prices, nowUsd] = await Promise.all([getDailyPrices(BITCOIN, days), readPrice()]);
    const years = days.flatMap((day) => (prices.has(day) ? [{ day, usd: prices.get(day)! }] : []));
    return { day: monthDay, nowUsd, years: years.reverse() };
  } catch (err) {
    logError("[on this day] Failed:", err);
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  }
}
