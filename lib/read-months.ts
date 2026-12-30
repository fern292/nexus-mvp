import { ApiError } from "@/lib/api-error";
import { logError } from "@/lib/log";
import { claim, marketCoins, readStored, save } from "@/lib/market-data";
import {
  FIRST_MONTH,
  type MonthChange,
  type MonthsAnswer,
  monthsBetween,
  nextMonth,
} from "@/lib/months";
import { getDailyPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { COIN_PREFIX } from "@/lib/tokens";

const KEY = "bitcoin-months";
const BITCOIN = "bitcoin";

/** The price on the first day of each month, by month. Such a price never changes. */
type Starts = Record<string, number>;

const thisMonth = () => new Date().toISOString().slice(0, 7);

async function readKept(): Promise<Starts> {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  return (row?.data ?? {}) as unknown as Starts;
}

/** The changes from one first day to the next, and from the last one until now. */
async function present(starts: Starts): Promise<MonthsAnswer> {
  const change = (month: string, from: number | undefined, to: number | null | undefined) =>
    from && to ? [{ month, percent: (to / from - 1) * 100 }] : [];
  const current = thisMonth();
  const past: MonthChange[] = monthsBetween(FIRST_MONTH, current)
    .slice(0, -1)
    .flatMap((month) => change(month, starts[month], starts[nextMonth(month)]));
  const price = (await marketCoins()).find((c) => c.id === BITCOIN)?.price;
  const at = (await readStored())?.fetchedAt ?? Date.now();
  return { past, now: change(current, starts[current], price)[0] ?? null, at };
}

/** Months without a price yet. The one of today only comes around noon. */
const missing = (starts: Starts) =>
  monthsBetween(FIRST_MONTH, thisMonth()).filter((month) => !(month in starts));

async function addTo(starts: Starts): Promise<Starts> {
  const due = missing(starts);
  const found = await getDailyPrices(
    `${COIN_PREFIX}${BITCOIN}`,
    due.map((month) => `${month}-01`)
  );
  const added = due.flatMap((month) => {
    const price = found.get(`${month}-01`);
    return price ? [[month, price] as const] : [];
  });
  return { ...starts, ...Object.fromEntries(added) };
}

/** What was read last, for a page that shouldn't wait. */
export async function storedMonths(): Promise<MonthsAnswer | null> {
  const answer = await present(await readKept());
  return answer.past.length > 0 ? answer : null;
}

/** How each month went for Bitcoin. Only asks for months nobody asked for before. */
export async function readMonths(): Promise<MonthsAnswer> {
  let starts = await readKept();
  if (missing(starts).length > 0) {
    if (await claim(KEY)) {
      try {
        starts = await addTo(starts);
        await save(KEY, starts);
      } catch (err) {
        logError("[months] Prices failed:", err);
      }
    } else {
      // Someone else is asking for the first time.
      for (let i = 0; Object.keys(starts).length === 0 && i < 30; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        starts = await readKept();
      }
    }
  }
  const answer = await present(starts);
  if (answer.past.length > 0) return answer;
  throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
}
