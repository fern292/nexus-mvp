import type { CheckResult } from "@/lib/alert-checker";
import { formatAmount } from "@/lib/format";
import { logError } from "@/lib/log";
import { notify } from "@/lib/notify";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { listSellable } from "@/lib/sellable";
import { becomingLong } from "@/lib/what-if";

const DAY_MS = 86_400_000;
const BUDGET_MS = 10_000;
const MAX_PER_RUN = 25;
const MAX_NAMED = 5;
/** How long before the day someone hears about it. */
export const NOTICE_DAYS = 14;
/** Less isn't worth waiting for, such as what came in as a reward. */
export const MIN_SOON_USD = 10;

interface Soon {
  symbol: string;
  amount: number;
  /** How many days from now. */
  days: number;
}

/** What to say about coins that will soon have been kept for more than a year. */
export function describeSoon(coins: Soon[]) {
  const text = ({ amount, symbol }: Soon) => `${formatAmount(amount)} ${symbol}`;
  const advice = "If you sell before then, the US usually taxes a gain more.";
  const [first] = coins;
  if (coins.length === 1) {
    const when = first.days === 1 ? "tomorrow" : `in ${first.days} days`;
    return {
      title: `${first.symbol} will soon be long-term`,
      message: `${text(first)} will be long-term ${when}. ${advice}`,
    };
  }
  const named = coins.slice(0, MAX_NAMED).map(text).join(", ");
  const others = coins.length - MAX_NAMED;
  return {
    title: `${coins.length} coins will soon be long-term`,
    message: `Long-term within ${Math.max(...coins.map((c) => c.days))} days: ${named}${
      others > 0 ? ` and ${others} more` : ""
    }. ${advice}`,
  };
}

/** The coins someone has that become long-term after one day, and at the latest on another. */
async function listSoon(userId: string, after: Date, until: Date, today: Date): Promise<Soon[]> {
  const day = (date: Date) => date.toISOString().slice(0, 10);
  const coins = await listSellable(userId);
  return coins.flatMap((item) => {
    const lots = becomingLong(item, day(after), day(until));
    const amount = lots.reduce((sum, lot) => sum + lot.amount, 0);
    if (amount * item.price < MIN_SOON_USD) return [];
    // On the last of these days all of it is.
    const days = Math.round((Date.parse(lots.at(-1)!.day) - today.getTime()) / DAY_MS);
    return [{ symbol: item.coin.symbol || item.coin.name, amount, days }];
  });
}

/**
 * Tell people two weeks before coins they bought have been kept for more than a year. Each day is
 * looked at once for an alert. For one user, or for everyone who has one.
 */
export async function checkLongTerm(userId?: string): Promise<CheckResult> {
  const started = Date.now();
  const today = new Date(started - (started % DAY_MS));
  const until = new Date(today.getTime() + NOTICE_DAYS * DAY_MS);
  const who = userId ? { userId } : { user: { isDemo: false } };
  const alerts = await prisma.alert.findMany({
    where: {
      ...who,
      type: "LONG_TERM",
      isActive: true,
      OR: [{ watchedUntil: null }, { watchedUntil: { lt: until } }],
    },
    orderBy: { watchedUntil: { sort: "asc", nulls: "first" } },
    take: MAX_PER_RUN,
  });
  const result: CheckResult = { checked: 0, triggered: [], unknown: 0 };
  for (const { id, userId: owner, watchedUntil } of alerts) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      result.checked++;
      const after = watchedUntil && watchedUntil > today ? watchedUntil : today;
      // A coin without a price is left out, and each day is only looked at once.
      await refreshPrices(owner);
      const coins = await listSoon(owner, after, until, today);
      // Only the run that moves the day tells about it, even when two overlap.
      const claim = await prisma.alert.updateMany({
        where: { id, isActive: true, watchedUntil },
        data: { watchedUntil: until, ...(coins.length > 0 && { triggeredAt: new Date() }) },
      });
      if (claim.count === 0 || coins.length === 0) continue;
      const notice = describeSoon(coins);
      await notify({ userId: owner, alertId: id, path: "/portfolio/sell", ...notice });
      result.triggered.push({ alertId: id, message: notice.message });
    } catch (err) {
      logError("[alerts] Long-term failed:", err);
    }
  }
  return result;
}
