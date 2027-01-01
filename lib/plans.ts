import { WATCHED_USER } from "@/lib/demo-week";
import { ApiError } from "@/lib/api";
import {
  buyingDays,
  EVERY,
  type Every,
  followPlan,
  isEvery,
  nextTime,
  type PlanResult,
  YEARS,
} from "@/lib/buying-plan";
import { nameCoins } from "@/lib/coin-names";
import { formatUsd } from "@/lib/format";
import { logError } from "@/lib/log";
import { isCoinKey } from "@/lib/networks";
import { notify } from "@/lib/notify";
import { getDailyPrices, getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/scope";

export const MAX_PLANS = 20;
const MAX_PER_RUN = 50;
const MAX_USD = 1e9;
const YEAR_MS = 366 * 24 * 60 * 60 * 1000;

export function parseContract(value: unknown): string {
  if (typeof value !== "string" || value.length > 200 || !isCoinKey(value)) {
    throw new ApiError(400, "Choose a coin");
  }
  return value;
}

export function parsePlanUsd(value: unknown): number {
  const usd = typeof value === "string" ? Number(value.replace(/[$,\s]/g, "")) : value;
  if (typeof usd !== "number" || !(usd >= 1 && usd <= MAX_USD)) {
    throw new ApiError(400, "Enter an amount of at least $1");
  }
  return usd;
}

export function parseEvery(value: unknown): Every {
  if (!isEvery(value)) throw new ApiError(400, "Choose how often");
  return value;
}

/** What someone would have now, had they bought a coin regularly. */
export async function tryPlan(
  userId: string,
  input: { contract: unknown; usd: unknown; every: unknown; years: unknown }
): Promise<{ name: string; result: PlanResult | null }> {
  const contract = parseContract(input.contract);
  const usd = parsePlanUsd(input.usd);
  const every = parseEvery(input.every);
  const years = Number(input.years);
  if (!YEARS.includes(years)) throw new ApiError(400, "Choose how many years");

  const now = new Date();
  const days = buyingDays(years, every, now);
  const [names, prices, current] = await Promise.all([
    nameCoins(userId, [contract]),
    getDailyPrices(contract, days),
    getPrices([contract]),
  ]).catch((err) => {
    logError("[plans] Prices failed:", err);
    throw new ApiError(502, "Past prices can't be read just now. Try again in a minute.");
  });
  const price = current.get(contract)?.usd;
  return {
    name: names.get(contract)?.name ?? contract,
    result: price
      ? followPlan(days, usd, (day) => prices.get(day), {
          day: now.toISOString().slice(0, 10),
          price,
        })
      : null,
  };
}

export const listPlans = (userId: string) =>
  prisma.buyingPlan.findMany({
    where: { userId },
    orderBy: [{ nextAt: "asc" }, { id: "asc" }],
    select: { id: true, contract: true, name: true, usd: true, every: true, nextAt: true },
  });

/** Remind someone of a plan, from the time they picked on. */
export async function addPlan(
  userId: string,
  input: { contract?: unknown; usd?: unknown; every?: unknown; startsAt?: unknown }
) {
  const contract = parseContract(input.contract);
  const usd = parsePlanUsd(input.usd);
  const every = parseEvery(input.every);
  const startsAt = new Date(typeof input.startsAt === "string" ? input.startsAt : NaN);
  if (!(startsAt.getTime() > Date.now() && startsAt.getTime() < Date.now() + YEAR_MS)) {
    throw new ApiError(400, "Choose a day from tomorrow on, within a year");
  }
  const name = (await nameCoins(userId, [contract])).get(contract)?.name;
  if (!name) throw new ApiError(400, "Choose a coin");
  await withLock(userId, async (tx) => {
    if ((await tx.buyingPlan.count({ where: { userId } })) >= MAX_PLANS) {
      throw new ApiError(400, `You can have up to ${MAX_PLANS} reminders`);
    }
    await tx.buyingPlan.create({
      data: { userId, contract, name: name.slice(0, 60), usd, every, startsAt, nextAt: startsAt },
    });
  });
}

/** Remind people whose day has come. Returns how many reminders went out. */
export async function sendPlanReminders(now = new Date()): Promise<number> {
  const due = await prisma.buyingPlan.findMany({
    where: { nextAt: { lte: now }, user: WATCHED_USER },
    orderBy: { nextAt: "asc" },
    take: MAX_PER_RUN,
  });
  let sent = 0;
  for (const { id, userId, name, usd, every: stored, startsAt, nextAt } of due) {
    const every = isEvery(stored) ? stored : "month";
    // Only the run that moves it on sends it, even when two overlap.
    const { count } = await prisma.buyingPlan.updateMany({
      where: { id, nextAt },
      data: { nextAt: nextTime(startsAt, every, now) },
    });
    if (count === 0) continue;
    try {
      await notify({
        userId,
        path: "/portfolio/plan",
        title: `Your plan: buy ${formatUsd(usd)} of ${name}`,
        message: `You wanted to be reminded ${EVERY[every]}. Folioheron never buys anything by itself.`,
      });
      sent++;
    } catch (err) {
      logError("[plans] Reminder failed:", err);
      // The next run tries again.
      await prisma.buyingPlan.updateMany({ where: { id }, data: { nextAt } });
    }
  }
  return sent;
}
