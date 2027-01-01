import { WATCHED_USER } from "@/lib/demo-week";
import { BACK, type CheckResult, checkAlerts, DEFAULT_PERCENT, settle } from "@/lib/alert-checker";
import { findCurrency } from "@/lib/exchange-rates";
import { checkFees } from "@/lib/fee-alerts";
import { formatUsd } from "@/lib/format";
import { logError } from "@/lib/log";
import { checkLongTerm } from "@/lib/long-term";
import { checkMilestone } from "@/lib/milestones";
import { addUp, refreshPrices, type Totals } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";
import { checkStable } from "@/lib/stable-alerts";

const BUDGET_MS = 10_000;
/** Older prices say nothing about the last day. */
const OLD_MS = 60 * 60 * 1000;
/** How much of the total may be without a price for it to still mean something. */
const MAX_MISSING = 0.05;

type Move = Pick<Totals, "totalUsd" | "change24hUsd" | "change24hPercent">;

/** Decide whether all coins together moved as far as an alert waits for. */
export function evaluateTotal(
  type: "TOTAL_DROP" | "TOTAL_RISE",
  threshold: number | null,
  move: Move | null
) {
  if (!move) return { met: null };
  const isDrop = type === "TOTAL_DROP";
  const wanted = threshold ?? DEFAULT_PERCENT;
  const moved = isDrop ? -move.change24hPercent : move.change24hPercent;
  if (moved < wanted) return { met: false, isNear: moved > wanted * BACK };
  const percent = moved.toFixed(1);
  const difference = formatUsd(Math.abs(move.change24hUsd));
  return {
    met: true,
    title: `Your coins ${isDrop ? "fell" : "rose"} ${percent}% in a day`,
    message: `Together they are worth ${formatUsd(move.totalUsd)} now, ${difference} ${
      isDrop ? "less" : "more"
    } than 24 hours ago.`,
  };
}

/**
 * How all coins together moved in a day. It goes by prices only, so buying more, or sending some
 * away, doesn't look like a rise or a fall. Null when too many prices are missing.
 */
async function readMove(userId: string): Promise<Move | null> {
  await refreshPrices(userId);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId }), { balance: { not: "0" }, valueUsd: { not: null } }] },
    select: { contract: true, valueUsd: true, change24h: true, priceUpdatedAt: true },
  });
  const size = (list: typeof assets) => list.reduce((sum, a) => sum + Math.abs(a.valueUsd!), 0);
  const isKnown = (a: (typeof assets)[number]) =>
    a.change24h !== null && (a.priceUpdatedAt?.getTime() ?? 0) > Date.now() - OLD_MS;
  const known = assets.filter(isKnown);
  const totals = addUp(known);
  if (totals.totalUsd <= 0 || size(known) < size(assets) * (1 - MAX_MISSING)) return null;
  return totals;
}

async function checkTotals(userId?: string): Promise<CheckResult> {
  const started = Date.now();
  const alerts = await prisma.alert.findMany({
    where: {
      isActive: true,
      type: { in: ["TOTAL_DROP", "TOTAL_RISE", "TOTAL_ROUND"] },
      ...(userId ? { userId } : { user: WATCHED_USER }),
    },
  });
  const result: CheckResult = { checked: 0, triggered: [], unknown: 0 };
  const byUser = Map.groupBy(alerts, (alert) => alert.userId);
  // In another order each time, so that nobody is always the one there was no time for.
  const users = [...byUser].sort(() => Math.random() - 0.5);
  for (const [id, own] of users) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      const move = await readMove(id);
      for (const alert of own) {
        result.checked++;
        if (alert.type === "TOTAL_ROUND") {
          const currency = await findCurrency(alert.currency);
          await checkMilestone(alert, move?.totalUsd ?? null, currency, result);
          continue;
        }
        const type = alert.type as "TOTAL_DROP" | "TOTAL_RISE";
        const threshold = alert.threshold === null ? null : Number(alert.threshold);
        await settle(alert, evaluateTotal(type, threshold, move), result, { path: "/portfolio" });
      }
    } catch (err) {
      logError("[alerts] Total failed:", err);
    }
  }
  return result;
}

/** Check every alert that doesn't wait for a wallet, for one user or for everyone. */
export async function checkEveryAlert(userId?: string): Promise<CheckResult> {
  const all = await Promise.all([
    checkAlerts(userId),
    checkTotals(userId),
    checkLongTerm(userId),
    checkStable(userId),
    checkFees(userId),
  ]);
  return {
    checked: all.reduce((sum, r) => sum + r.checked, 0),
    triggered: all.flatMap((r) => r.triggered),
    unknown: all.reduce((sum, r) => sum + r.unknown, 0),
  };
}
