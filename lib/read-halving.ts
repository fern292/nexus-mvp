import { ApiError } from "@/lib/api-error";
import { readTip } from "@/lib/bitcoin-network";
import {
  type HalvingAnswer,
  halvingDays,
  HALVINGS,
  minedBy,
  nextHalving,
  rewardAt,
  type Tip,
  yearsLater,
} from "@/lib/halving";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import { getDailyPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { COIN_PREFIX } from "@/lib/tokens";

const KEY = "halving";
const FRESH_MS = 10 * 60_000;

interface Kept {
  tip: Tip;
  prices: Record<string, number>;
}

function present({ tip, prices }: Kept): HalvingAnswer {
  const priceOn = (day: string) => prices[day] ?? null;
  return {
    tip,
    reward: rewardAt(tip.height),
    mined: minedBy(tip.height),
    next: nextHalving(tip),
    past: HALVINGS.map(({ height, at }) => {
      const day = at.slice(0, 10);
      return {
        day,
        reward: rewardAt(height),
        price: priceOn(day),
        yearLater: priceOn(yearsLater(day, 1)),
        twoYearsLater: priceOn(yearsLater(day, 2)),
      };
    }).reverse(),
  };
}

async function readKept() {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  if (!row?.data || !row.fetchedAt) return null;
  return { ...(row.data as unknown as Kept), fetchedAt: row.fetchedAt.getTime() };
}

/** The days that are over. Their prices never change, so they are only asked for once. */
async function readPrices(known: Record<string, number>): Promise<Record<string, number>> {
  const today = new Date().toISOString().slice(0, 10);
  // Nobody has a price for the first of them.
  const due = halvingDays().filter((day) => day < today && !(day in known) && day > "2013-05-01");
  if (due.length === 0) return known;
  try {
    const found = await getDailyPrices(`${COIN_PREFIX}bitcoin`, due);
    const added = due.flatMap((day) => (found.has(day) ? [[day, found.get(day)!] as const] : []));
    return { ...known, ...Object.fromEntries(added) };
  } catch (err) {
    // The countdown is worth showing without them.
    logError("[halving] Past prices failed:", err);
    return known;
  }
}

/** What was read last, for a page that shouldn't wait. */
export async function storedHalving(): Promise<HalvingAnswer | null> {
  const kept = await readKept();
  return kept && present(kept);
}

/** How far it is to the next halving, and what the price did after earlier ones. */
export async function readHalving(): Promise<HalvingAnswer> {
  let kept: (Kept & { fetchedAt: number }) | null = await readKept();
  if (kept && Date.now() - kept.fetchedAt < FRESH_MS) return present(kept);
  if (await claim(KEY)) {
    try {
      const [{ height, at }, prices] = await Promise.all([
        readTip(),
        readPrices(kept?.prices ?? {}),
      ]);
      const tip = { height, at };
      await save(KEY, { tip, prices });
      return present({ tip, prices });
    } catch (err) {
      logError("[halving] Failed:", err);
    }
  } else {
    // Someone else is asking for the first time.
    for (let i = 0; !kept && i < 30; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      kept = await readKept();
    }
  }
  // An older block says nearly the same, as the days still count down from it.
  if (kept) return present(kept);
  throw new ApiError(502, "Bitcoin's network can't be read just now. Try again in a minute.");
}
