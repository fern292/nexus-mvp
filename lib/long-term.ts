import { WATCHED_USER } from "@/lib/demo-week";
import { readWait, type WaitMethod } from "@/lib/alert-text";
import type { CheckResult } from "@/lib/alert-checker";
import { formatAmount } from "@/lib/format";
import { logError } from "@/lib/log";
import { notify } from "@/lib/notify";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { listLots, listSellable } from "@/lib/sellable";
import { becomingLong } from "@/lib/what-if";

const DAY_MS = 86_400_000;
const BUDGET_MS = 10_000;
const MAX_PER_RUN = 25;
const MAX_NAMED = 5;
/** How long before the day someone hears about it. */
export const NOTICE_DAYS = 14;
/** Less isn't worth waiting for, such as what came in as a reward. In whatever money it is. */
export const MIN_SOON_USD = 10;

interface Soon {
  symbol: string;
  amount: number;
  /** How many days from now. */
  days: number;
}

/** How to say it for each country, after the coins it is about. */
const WORDS: Record<
  WaitMethod,
  { title: string; message: string; within: string; advice: string }
> = {
  first: {
    title: "will soon be long-term",
    message: "will be long-term",
    within: "Long-term",
    advice: "If you sell before then, the US usually taxes a gain more.",
  },
  germany: {
    title: "will soon be tax-free",
    message: "will be tax-free",
    within: "Tax-free",
    advice: "If you sell before then, Germany can tax a gain like your salary.",
  },
  australia: {
    title: "will soon get the discount",
    message: "will get the discount",
    within: "Discount",
    advice: "If you sell before then, Australia counts all of a gain and not half.",
  },
  portugal: {
    title: "will soon be tax-free",
    message: "will be tax-free",
    within: "Tax-free",
    advice: "If you sell before then, Portugal usually taxes a gain at 28%.",
  },
};

/** What to say about coins that will soon have been kept long enough to pay less tax. */
export function describeSoon(coins: Soon[], method: WaitMethod = "first") {
  const text = ({ amount, symbol }: Soon) => `${formatAmount(amount)} ${symbol}`;
  const words = WORDS[method];
  const [first] = coins;
  if (coins.length === 1) {
    const when = first.days === 1 ? "tomorrow" : `in ${first.days} days`;
    return {
      title: `${first.symbol} ${words.title}`,
      message: `${text(first)} ${words.message} ${when}. ${words.advice}`,
    };
  }
  const named = coins.slice(0, MAX_NAMED).map(text).join(", ");
  const others = coins.length - MAX_NAMED;
  return {
    title: `${coins.length} coins ${words.title}`,
    message: `${words.within} within ${Math.max(...coins.map((c) => c.days))} days: ${named}${
      others > 0 ? ` and ${others} more` : ""
    }. ${words.advice}`,
  };
}

/** The coins someone has that will have been kept for long after one day, and at the latest on another. */
async function listSoon(
  userId: string,
  method: WaitMethod,
  after: Date,
  until: Date,
  today: Date
): Promise<Soon[]> {
  const day = (date: Date) => date.toISOString().slice(0, 10);
  const coins =
    method === "first" ? await listSellable(userId) : (await listLots(userId, method)).coins;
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
 * Tell people two weeks before coins they bought have been kept long enough to pay less tax. Each day is
 * looked at once for an alert. For one user, or for everyone who has one.
 */
export async function checkLongTerm(userId?: string): Promise<CheckResult> {
  const started = Date.now();
  const today = new Date(started - (started % DAY_MS));
  const until = new Date(today.getTime() + NOTICE_DAYS * DAY_MS);
  const who = userId ? { userId } : { user: WATCHED_USER };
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
  for (const { id, userId: owner, watchedUntil, condition } of alerts) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      result.checked++;
      const method = readWait((condition as { wait?: unknown } | null)?.wait);
      const after = watchedUntil && watchedUntil > today ? watchedUntil : today;
      // A coin without a price is left out, and each day is only looked at once.
      await refreshPrices(owner);
      const coins = await listSoon(owner, method, after, until, today);
      // Only the run that moves the day tells about it, even when two overlap.
      const claim = await prisma.alert.updateMany({
        where: { id, isActive: true, watchedUntil },
        data: { watchedUntil: until, ...(coins.length > 0 && { triggeredAt: new Date() }) },
      });
      if (claim.count === 0 || coins.length === 0) continue;
      const notice = describeSoon(coins, method);
      await notify({ userId: owner, alertId: id, path: "/portfolio/sell", ...notice });
      result.triggered.push({ alertId: id, message: notice.message });
    } catch (err) {
      logError("[alerts] Long-term failed:", err);
    }
  }
  return result;
}
