import { ApiError } from "@/lib/api-error";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { claim, marketCoins, readStored, save } from "@/lib/market-data";
import { listMarket } from "@/lib/market";
import { LOOK_BACK, type Mood, MOOD_COINS, MOOD_DAYS, moodOn } from "@/lib/mood";
import { alike, dailyMoves, daysBefore } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { staysAtOne } from "@/lib/stable-alerts";
import { COIN_PREFIX } from "@/lib/tokens";

const KEY = "mood";
const FRESH_MS = 60 * 60_000;
const BITCOIN = `${COIN_PREFIX}bitcoin`;
/** More than are needed, as stablecoins and copies of other coins are left out. */
const ASKED = 45;
const AT_ONCE = 6;
const TIME_MS = 25_000;
/** Coins that move this much alike are one coin in two forms, such as staked ether. */
const COPY = 0.99;
/** Days to tell those two by. */
const RECENT = 180;
const ENOUGH = 0.8;

type Kept = Omit<Mood, "fetchedAt" | "coinGecko">;

/** The largest coins that move by themselves, with their price on each of the days. */
async function readLargest(days: string[], recent: string[]) {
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
      logError("[mood] Past prices failed:", err);
    }
  });
  return market.flatMap((coin) => {
    const prices = found.get(coin.contract);
    const known = recent.flatMap((day) => prices?.get(day) ?? []);
    // One that is new, or whose past nobody knows, says nothing about the mood.
    if (!prices || known.length < RECENT * ENOUGH || staysAtOne(known)) return [];
    return [{ price: coin.price, prices, moves: dailyMoves(recent, prices) }];
  });
}

async function workOut(): Promise<Kept> {
  const today = new Date().toISOString().slice(0, 10);
  const past = daysBefore(LOOK_BACK + MOOD_DAYS);
  const recent = past.slice(-RECENT);
  // The market is read first, so that there are coins to ask about.
  const bitcoin = (await listMarket()).data.find((c) => c.contract === BITCOIN);
  const [prices, largest] = await Promise.all([
    getDailyPrices(BITCOIN, past),
    readLargest(past, recent),
  ]);
  const kept: Array<{ moves: Array<number | null> }> = [{ moves: dailyMoves(recent, prices) }];
  const others: Array<Array<number | undefined>> = [];
  for (const coin of largest) {
    if (kept.length > MOOD_COINS) break;
    if (kept.some((k) => (alike(k.moves, coin.moves) ?? 0) >= COPY)) continue;
    kept.push(coin);
    others.push([...past.map((day) => coin.prices.get(day)), coin.price ?? undefined]);
  }
  const line = [...past.map((day) => prices.get(day)), bitcoin?.price ?? prices.get(today)];
  const now = moodOn(past.length, line, others);
  if (!now) throw new Error("Too few prices to go by");
  return {
    ...now,
    coins: others.length + 1,
    past: past.slice(LOOK_BACK).flatMap((day, i) => {
      const mood = moodOn(LOOK_BACK + i, line, others);
      return mood ? [{ day, score: Math.round(mood.score * 10) / 10 }] : [];
    }),
  };
}

const readOther = async () => (await readStored())?.totals?.mood ?? null;

/** What was worked out last, for a page that shouldn't wait. */
export async function storedMood(): Promise<Mood | null> {
  const [row, coinGecko] = await Promise.all([
    prisma.marketData.findUnique({ where: { key: KEY } }),
    readOther(),
  ]);
  if (!row?.data || !row.fetchedAt) return null;
  return { ...(row.data as unknown as Kept), coinGecko, fetchedAt: row.fetchedAt.getTime() };
}

/** The mood of the market, worked out once an hour while someone looks. */
export async function readMood(): Promise<Mood> {
  let stored = await storedMood();
  if (stored && Date.now() - stored.fetchedAt < FRESH_MS) return stored;
  if (await claim(KEY)) {
    try {
      await save(KEY, await workOut());
      return (await storedMood())!;
    } catch (err) {
      logError("[mood] Failed:", err);
    }
  } else {
    // Someone else is asking for the first time.
    for (let i = 0; !stored && i < 60; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      stored = await storedMood();
    }
  }
  if (stored) return stored;
  throw new ApiError(502, "The mood can't be worked out just now. Try again in a minute.");
}
