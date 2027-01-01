import { WATCHED_USER } from "@/lib/demo-week";
import type { CheckResult } from "@/lib/alert-checker";
import { toAmount, formatUsd } from "@/lib/format";
import { logError } from "@/lib/log";
import { notify } from "@/lib/notify";
import { getDailyPrices, getPrices, getPricesOn } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";

const DAY_MS = 86_400_000;
/** At or below the first it slipped. The second is told as well, as it is a lot worse. */
export const SLIPS = [0.99, 0.95];
/** From here on it is back. */
const BACK_AT = 0.995;
/** How near $1 a price has to be to count as $1, and on how many of the days of a year. */
const NEAR = 0.01;
const MOST_DAYS = 0.75;
const MIN_DAYS = 30;
/** Days to look at first, as one question then does for many coins. */
const FIRST_DAYS = [30, 180];
/** Less of a coin isn't worth a warning. It also leaves out most of what scammers send. */
const MIN_AMOUNT = 1;
const AT_ONCE = 50;

/** For each coin, the lowest of the levels above that someone was told about. */
type Told = Record<string, number>;

const isNear = (price: number | undefined) => price !== undefined && Math.abs(price - 1) <= NEAR;

/** Whether a coin was at $1 on most days of a year, so that it is meant to stay there. */
export function staysAtOne(prices: number[]): boolean {
  return prices.length >= MIN_DAYS && prices.filter(isNear).length >= prices.length * MOST_DAYS;
}

/**
 * Which of these coins are meant to stay at $1. Their own prices say so, which needs no list that
 * someone has to keep, and no name that anyone can give a coin.
 */
async function findStable(contracts: string[]): Promise<Set<string>> {
  const today = Date.now() - (Date.now() % DAY_MS);
  const dayBefore = (days: number) => new Date(today - days * DAY_MS);
  const likely = new Set<string>();
  for (let i = 0; i < contracts.length; i += AT_ONCE) {
    const batch = contracts.slice(i, i + AT_ONCE);
    const past = await Promise.all(FIRST_DAYS.map((days) => getPricesOn(batch, dayBefore(days))));
    for (const contract of batch) {
      if (past.some((prices) => isNear(prices.get(contract)))) likely.add(contract);
    }
  }
  const year = Array.from({ length: 365 }, (_, i) =>
    dayBefore(i + 1)
      .toISOString()
      .slice(0, 10)
  );
  const stable = new Set<string>();
  for (const contract of likely) {
    const prices = await getDailyPrices(contract, year);
    if (staysAtOne(year.flatMap((day) => prices.get(day) ?? []))) stable.add(contract);
  }
  return stable;
}

/** Tell people when a coin they have that is meant to stay at $1 no longer does. */
export async function checkStable(userId?: string): Promise<CheckResult> {
  const result: CheckResult = { checked: 0, triggered: [], unknown: 0 };
  const alerts = await prisma.alert.findMany({
    where: {
      type: "STABLE_SLIP",
      isActive: true,
      ...(userId ? { userId } : { user: WATCHED_USER }),
    },
  });
  if (alerts.length === 0) return result;
  try {
    const held = new Map<string, Array<{ contract: string; name: string }>>();
    for (const owner of new Set(alerts.map((a) => a.userId))) {
      const assets = await prisma.asset.findMany({
        where: { AND: [assetsIn({ userId: owner }), { balance: { not: "0" } }] },
        select: { contract: true, symbol: true, name: true, balance: true, decimals: true },
      });
      const coins = new Map(
        assets
          .filter((a) => toAmount(a.balance, a.decimals) >= MIN_AMOUNT)
          .map((a) => [
            a.contract,
            { contract: a.contract, name: a.symbol || a.name || a.contract },
          ])
      );
      held.set(owner, [...coins.values()]);
    }
    const all = [...new Set([...held.values()].flat().map((c) => c.contract))];
    const prices = await getPrices(all);
    const isLow = (contract: string) => (prices.get(contract)?.usd ?? 1) <= SLIPS[0];
    // What is owed has a price below zero, and nothing to lose by falling.
    const low = all.filter((c) => isLow(c) && prices.get(c)!.usd > 0);
    const stable = await findStable(low);

    for (const alert of alerts) {
      result.checked++;
      const told = (alert.condition ?? {}) as Told;
      const next: Told = {};
      const news: Array<{ contract: string; name: string; usd: number }> = [];
      for (const { contract, name } of held.get(alert.userId) ?? []) {
        const usd = prices.get(contract)?.usd;
        const before = told[contract];
        // Without a price, or when it is on its way back, everything stays as it was.
        if (before !== undefined && (usd === undefined || usd < BACK_AT)) next[contract] = before;
        if (usd === undefined || !stable.has(contract)) continue;
        const level = SLIPS.findLast((slip) => usd <= slip)!;
        if (before !== undefined && before <= level) continue;
        next[contract] = level;
        news.push({ contract, name, usd });
      }
      if (JSON.stringify(next) === JSON.stringify(told)) continue;
      // Only the run that writes this down tells about it, even when two overlap.
      const claim = await prisma.alert.updateMany({
        where: { id: alert.id, isActive: true, updatedAt: alert.updatedAt },
        data: { condition: next, ...(news.length > 0 && { triggeredAt: new Date() }) },
      });
      if (claim.count === 0) continue;
      for (const { contract, name, usd } of news) {
        const message = `${name} is at ${formatUsd(usd)}. It is meant to stay at $1. This can pass by itself, but such a coin can also fall further.`;
        await notify({
          userId: alert.userId,
          alertId: alert.id,
          title: `${name} slipped below $1`,
          message,
          path: `/portfolio/${encodeURIComponent(contract)}`,
        });
        result.triggered.push({ alertId: alert.id, message });
      }
    }
  } catch (err) {
    // Nothing was written down for whoever wasn't told, so the next run tries again.
    logError("[alerts] Dollar coins failed:", err);
    result.unknown += alerts.length - result.checked;
    result.checked = alerts.length;
  }
  return result;
}
