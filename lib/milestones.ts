import type { CheckResult } from "@/lib/alert-checker";
import type { Currency } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import type { Alert } from "@prisma/client";

const STEPS = [1, 2.5, 5];
/** Anything below isn't worth a message. */
const FIRST_POWER = 2;
const LAST_POWER = 15;

/** 100, 250, 500, 1,000, 2,500 and so on. */
const ROUND = Array.from({ length: LAST_POWER - FIRST_POWER }, (_, i) =>
  STEPS.map((step) => step * 10 ** (FIRST_POWER + i))
).flat();

/** The highest round number an amount has passed, or 0, and the one that comes next. */
export const milestones = (amount: number) => ({
  passed: ROUND.findLast((round) => round <= amount) ?? 0,
  next: ROUND.find((round) => round > amount) ?? null,
});

/** The highest one its owner knows of. Null when the alert has never been checked. */
function readReached(condition: unknown): number | null {
  const reached = (condition as { reached?: unknown } | null)?.reached;
  return typeof reached === "number" ? reached : null;
}

/** What to say about a total. Null when there is nothing new. */
export function describeMilestone(totalUsd: number, reached: number, currency: Currency) {
  const { passed, next } = milestones(totalUsd * currency.perUsd);
  if (passed <= reached) return null;
  const write = (amount: number) => formatUsd(amount, { code: currency.code, perUsd: 1 });
  return {
    title: `Your coins passed ${write(passed)}`,
    message: `Together they are worth ${formatUsd(totalUsd, currency)} now.${
      next === null ? "" : ` The next round number is ${write(next)}.`
    }`,
  };
}

/** Tell about a round number that was never passed before. The first check only looks. */
export async function checkMilestone(
  alert: Alert,
  totalUsd: number | null,
  currency: Currency | null,
  result: CheckResult
): Promise<void> {
  if (totalUsd === null || !currency) {
    result.unknown++;
    return;
  }
  const reached = readReached(alert.condition);
  const { passed } = milestones(totalUsd * currency.perUsd);
  if (reached !== null && passed <= reached) return;
  const news = reached === null ? null : describeMilestone(totalUsd, reached, currency);
  // Only the run that writes it down tells about it, even when two runs overlap.
  const claim = await prisma.alert.updateMany({
    where: { id: alert.id, isActive: true, updatedAt: alert.updatedAt },
    data: { condition: { reached: passed }, ...(news && { triggeredAt: new Date() }) },
  });
  if (claim.count === 0 || !news) return;
  await notify({ userId: alert.userId, alertId: alert.id, path: "/portfolio", ...news });
  result.triggered.push({ alertId: alert.id, message: news.message });
}
