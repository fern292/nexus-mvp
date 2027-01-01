import { WATCHED_USER } from "@/lib/demo-week";
import { timingSafeEqual } from "node:crypto";
import type { CheckResult } from "@/lib/alert-checker";
import { checkEveryAlert } from "@/lib/total-alerts";
import { addDueRewards } from "@/lib/auto-rewards";
import { addDueSwaps } from "@/lib/auto-swaps";
import { refreshOneCategory } from "@/lib/category-coins";
import { deleteExpiredDemoUsers } from "@/lib/demo-user";
import { sendDriftAlerts } from "@/lib/drift";
import { checkFamous } from "@/lib/famous";
import { getMarket, refreshTotals, save } from "@/lib/market-data";
import { sendDueNews } from "@/lib/newsletter";
import { sendNoteReminders } from "@/lib/notes";
import { sendPlanReminders } from "@/lib/plans";
import { warnAboutLoans } from "@/lib/loan-watch";
import { tellSellSteps } from "@/lib/sell-steps";
import { refreshPrices, syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { deleteOldProblems } from "@/lib/problems";
import { deleteOldVisits } from "@/lib/visits";
import { watchWallets } from "@/lib/wallet-events";
import { sendDueSummaries } from "@/lib/weekly-summary";
import { thinOutWalletValues } from "@/lib/value-history";
import { lockStored } from "@/lib/lock-stored";
import { logError } from "@/lib/log";

const HOUR_MS = 60 * 60 * 1000;
const MAX_WALLETS_PER_RUN = 25;
const SYNC_BUDGET_MS = 35_000;

/** An outside scheduler has a password of its own, which can be changed without the other. */
export function isCronRequest(authorization: string | null): boolean {
  if (!authorization) return false;
  const actual = Buffer.from(authorization);
  return [process.env.CRON_SECRET, process.env.SCHEDULER_SECRET].some((secret) => {
    if (!secret) return false;
    const expected = Buffer.from(`Bearer ${secret}`);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  });
}

/** Where the time of the last run is kept, for the owner. */
export const LAST_CHECK = "last-check";

export interface CronResult {
  walletsSynced: number;
  walletsFailed: number;
  alerts: CheckResult;
  summariesSent: number;
  driftAlertsSent: number;
  remindersSent: number;
  rewardsAdded: number;
  /** Purchases and sales that were written down from swaps in a wallet. */
  swapsAdded: number;
  newsSent: number;
  /** How many were told that a famous wallet made a big move. */
  famousTold: number;
}

/** Accounts with only typed-in tokens have no sync to record their value, so do it here. */
async function recordTypedPortfolios(since: Date) {
  const users = await prisma.user.findMany({
    where: {
      ...WATCHED_USER,
      portfolios: { some: { isSynced: false, assets: { some: {} } } },
      snapshots: { none: { createdAt: { gt: since } } },
    },
    take: MAX_WALLETS_PER_RUN,
    select: { id: true },
  });
  for (const { id } of users) {
    await refreshPrices(id).catch((err) => logError("[cron] Prices failed:", err));
  }
}

/**
 * The scheduled job: refresh the stalest wallets, then check every price alert.
 * Wallets that don't fit in one run go first in the next.
 */
export async function runScheduledCheck(): Promise<CronResult> {
  const started = Date.now();
  await prisma.verificationToken.deleteMany({ where: { expires: { lt: new Date() } } });
  await prisma.emailCode.deleteMany({ where: { expires: { lt: new Date() } } });
  await prisma.attempt.deleteMany({ where: { resetAt: { lt: new Date() } } });
  await prisma.arrival.deleteMany({
    where: { createdAt: { lt: new Date(started - 7 * 24 * HOUR_MS) } },
  });
  await deleteExpiredDemoUsers();
  await lockStored("all");
  await deleteOldProblems();
  await deleteOldVisits();
  await thinOutWalletValues();

  const olderThan = (hours: number) => [
    { syncStartedAt: null },
    { syncStartedAt: { lt: new Date(started - hours * HOUR_MS) } },
  ];
  const wallets = await prisma.wallet.findMany({
    where: {
      user: WATCHED_USER,
      portfolios: { some: { isSynced: true } },
      OR: [
        { OR: olderThan(20) },
        // Someone who wants to know what comes and goes gets looked at every hour instead of once a day.
        {
          AND: [
            { OR: olderThan(1) },
            {
              user: {
                alerts: { some: { type: { in: ["NEW_ASSET", "COINS_LEFT"] }, isActive: true } },
              },
            },
          ],
        },
      ],
    },
    orderBy: { syncStartedAt: { sort: "asc", nulls: "first" } },
    take: MAX_WALLETS_PER_RUN,
    select: { id: true },
  });

  let walletsSynced = 0;
  let walletsFailed = 0;
  for (const { id } of wallets) {
    if (Date.now() - started > SYNC_BUDGET_MS) break;
    try {
      const { status } = await syncWallet(id);
      if (status === "success") walletsSynced++;
      if (status === "error") walletsFailed++;
    } catch (err) {
      logError("[cron] Sync failed:", err);
      walletsFailed++;
    }
  }

  await recordTypedPortfolios(new Date(started - 20 * HOUR_MS));

  const [
    alerts,
    summariesSent,
    driftAlertsSent,
    plansSent,
    stepsTold,
    loansTold,
    notesSent,
    rewardsAdded,
    swapsAdded,
    newsSent,
    famousTold,
  ] = await Promise.all([
    checkEveryAlert(),
    sendDueSummaries().catch((err) => {
      logError("[cron] Summaries failed:", err);
      return 0;
    }),
    sendDriftAlerts().catch((err) => {
      logError("[cron] Drift alerts failed:", err);
      return 0;
    }),
    sendPlanReminders().catch((err) => {
      logError("[cron] Reminders failed:", err);
      return 0;
    }),
    tellSellSteps().catch((err) => {
      logError("[cron] Selling plans failed:", err);
      return 0;
    }),
    warnAboutLoans().catch((err) => {
      logError("[cron] Loans failed:", err);
      return 0;
    }),
    sendNoteReminders().catch((err) => {
      logError("[cron] Note reminders failed:", err);
      return 0;
    }),
    addDueRewards().catch((err) => {
      logError("[cron] Staking rewards failed:", err);
      return 0;
    }),
    addDueSwaps().catch((err) => {
      logError("[cron] Swaps failed:", err);
      return 0;
    }),
    sendDueNews().catch((err) => {
      logError("[cron] Newsletter failed:", err);
      return 0;
    }),
    checkFamous().catch((err) => {
      logError("[cron] Famous wallets failed:", err);
      return 0;
    }),
    // Wallets that were removed, and what went wrong when one was added.
    watchWallets().catch((err) => logError("[cron] Watching wallets failed:", err)),
    // So that whoever opens the market page next finds a recent list waiting.
    // The list leaves one request over in a minute. A category gets it, or else the totals.
    refreshOneCategory()
      .then((hadOne) => (hadOne ? undefined : refreshTotals()))
      .catch((err) => logError("[cron] Category failed:", err))
      .then(getMarket)
      .catch((err) => logError("[cron] Market failed:", err)),
  ]);
  await save(LAST_CHECK, {});
  return {
    walletsSynced,
    walletsFailed,
    alerts,
    summariesSent,
    driftAlertsSent,
    remindersSent: plansSent + stepsTold + loansTold + notesSent,
    rewardsAdded,
    swapsAdded,
    newsSent,
    famousTold,
  };
}
