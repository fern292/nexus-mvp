import { WATCHED_USER } from "@/lib/demo-week";
import { ApiError } from "@/lib/api";
import { formatPercent, formatUsd, toAmount } from "@/lib/format";
import { notify } from "@/lib/notify";
import { refreshPrices } from "@/lib/portfolio";
import { getPricesOn } from "@/lib/prices";
import { owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";
import { logError } from "@/lib/log";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_PER_RUN = 25;
const COINS_PER_REQUEST = 100;
/** Coins worth less than this part of everything are no news, however far they moved. */
const MIN_SHARE = 0.01;
const MIN_MOVE = 0.5;
const MOVERS = 2;

export interface Moved {
  name: string;
  /** What someone has of it is worth this now, and the same coins were worth that a week ago. */
  nowUsd: number;
  beforeUsd: number | null;
}

/** The week in a sentence or three. Null when there is nothing with a known price. */
export function describeWeek(coins: Moved[]): { title: string; message: string } | null {
  const total = coins.reduce((sum, c) => sum + c.nowUsd, 0);
  const known = coins.flatMap((c) => (c.beforeUsd ? [{ ...c, beforeUsd: c.beforeUsd }] : []));
  const before = known.reduce((sum, c) => sum + c.beforeUsd, 0);
  if (total <= 0 || before <= 0) return null;
  // Only the coins that are there now, so that adding some doesn't look like a gain.
  const change = known.reduce((sum, c) => sum + c.nowUsd - c.beforeUsd, 0);
  const percent = (change / before) * 100;
  const isEven = Math.abs(percent) < 0.05;

  const moves = known
    .filter((c) => Math.max(c.nowUsd, c.beforeUsd) >= total * MIN_SHARE)
    .map(({ name, nowUsd, beforeUsd }) => ({ name, percent: (nowUsd / beforeUsd - 1) * 100 }))
    .sort((a, b) => b.percent - a.percent);
  const list = (some: typeof moves) =>
    some
      .slice(0, MOVERS)
      .map((m) => `${m.name} ${formatPercent(m.percent)}`)
      .join(", ");
  const up = list(moves.filter((m) => m.percent >= MIN_MOVE));
  const down = list(moves.filter((m) => m.percent <= -MIN_MOVE).reverse());
  return {
    title: isEven
      ? "Your week: no change"
      : `Your week: ${change > 0 ? "up" : "down"} ${Math.abs(percent).toFixed(1)}%`,
    message: [
      isEven
        ? `Your coins are worth ${formatUsd(total)}, about the same as a week ago.`
        : `Your coins are worth ${formatUsd(total)}, ${formatUsd(Math.abs(change))} ${change > 0 ? "more" : "less"} than a week ago.`,
      up && `Up most: ${up}.`,
      down && `Down most: ${down}.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

/** Whether it is Monday from nine, or Tuesday, where someone is. Tuesday is for a late run. */
export function isTimeForSummary(zone: string, now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((p) => p.type === type)?.value;
  const day = read("weekday");
  return day === "Tue" || (day === "Mon" && Number(read("hour")) >= 9);
}

export function parseZone(value: unknown): string {
  try {
    if (typeof value !== "string" || value.length > 60) throw new Error();
    return new Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    throw new ApiError(400, "That time zone doesn't exist");
  }
}

/** What someone's coins are worth, and what the same coins were worth at a moment before. */
export async function readMoved(
  userId: string,
  at: Date
): Promise<Array<Moved & { contract: string }>> {
  await refreshPrices(userId);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId }), { balance: { not: "0" }, priceUsd: { not: null } }] },
  });
  const coins = new Map<string, { name: string; amount: number; priceUsd: number }>();
  for (const { contract, symbol, name, balance, decimals, priceUsd } of assets) {
    // Coins that have to be given back count against the same coin.
    const owed = owedCoin(contract);
    const key = owed ?? contract;
    const coin = coins.get(key) ?? {
      name: symbol || name || contract,
      amount: 0,
      priceUsd: Math.abs(priceUsd!),
    };
    coin.amount += (owed ? -1 : 1) * toAmount(balance, decimals);
    coins.set(key, coin);
  }
  // The price around noon is asked for, so half a day earlier is that moment.
  const step = 10 * 60 * 1000;
  const then = new Date(Math.floor(at.getTime() / step) * step - DAY_MS / 2);
  const contracts = [...coins.keys()];
  const before = new Map<string, number>();
  for (let i = 0; i < contracts.length; i += COINS_PER_REQUEST) {
    const some = await getPricesOn(contracts.slice(i, i + COINS_PER_REQUEST), then);
    for (const [contract, usd] of some) before.set(contract, usd);
  }
  return [...coins].map(([contract, { name, amount, priceUsd }]) => {
    const old = before.get(contract);
    return {
      contract,
      name,
      nowUsd: amount * priceUsd,
      beforeUsd: old === undefined ? null : amount * old,
    };
  });
}

/** Send someone their week, in the app and on their devices. False when there is none to tell. */
export async function sendSummary(userId: string): Promise<boolean> {
  const week = describeWeek(await readMoved(userId, new Date(Date.now() - 7 * DAY_MS)));
  if (!week) return false;
  await notify({ userId, path: "/portfolio", ...week });
  return true;
}

/** Send the summaries whose time has come. Returns how many went out. */
export async function sendDueSummaries(now = new Date()): Promise<number> {
  const waiting = await prisma.user.findMany({
    where: {
      summaryZone: { not: null },
      AND: [
        WATCHED_USER,
        {
          OR: [
            { summarySentAt: null },
            { summarySentAt: { lt: new Date(now.getTime() - 4 * DAY_MS) } },
          ],
        },
      ],
    },
    select: { id: true, summaryZone: true, summarySentAt: true },
  });
  const due = waiting.filter((u) => isTimeForSummary(u.summaryZone!, now)).slice(0, MAX_PER_RUN);
  let sent = 0;
  for (const { id, summarySentAt } of due) {
    // Only the run that claims it sends it, even when two overlap.
    const claim = await prisma.user.updateMany({
      where: { id, summarySentAt },
      data: { summarySentAt: now },
    });
    if (claim.count === 0) continue;
    try {
      if (await sendSummary(id)) sent++;
    } catch (err) {
      logError("[summary] Failed:", err);
      // The next run tries again.
      await prisma.user.updateMany({ where: { id }, data: { summarySentAt } });
    }
  }
  return sent;
}
