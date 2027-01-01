import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { formatUsd } from "@/lib/format";
import type { Goal } from "@/lib/goal-plan";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";

const MAX_USD = 1e12;
const MAX_YEARS = 60;

/** Check a goal that someone typed in, or that is in a backup. */
export function parseGoal(input: { usd?: unknown; by?: unknown }): Goal {
  const usd = typeof input.usd === "string" ? Number(input.usd.replace(/[$,\s]/g, "")) : input.usd;
  if (typeof usd !== "number" || !(usd >= 1 && usd <= MAX_USD)) {
    throw new ApiError(400, "Enter an amount of at least $1");
  }
  if (input.by === null || input.by === undefined || input.by === "") return { usd, by: null };
  const by = String(input.by);
  const day = new Date(/^\d{4}-\d{2}-\d{2}$/.test(by) ? `${by}T00:00:00Z` : NaN);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== by) {
    throw new ApiError(400, "Choose a day, or leave it empty");
  }
  if (day.getUTCFullYear() > new Date().getUTCFullYear() + MAX_YEARS) {
    throw new ApiError(400, "That day is too far away");
  }
  return { usd, by };
}

/** The columns a goal is kept in. */
export const goalColumns = (goal: Goal | null, isReached: boolean) => ({
  goalUsd: goal?.usd ?? null,
  goalBy: goal?.by ? new Date(`${goal.by}T00:00:00Z`) : null,
  goalReachedAt: goal && isReached ? new Date() : null,
});

export function goalOf(user: { goalUsd: number | null; goalBy: Date | null }): Goal | null {
  if (user.goalUsd === null) return null;
  return { usd: user.goalUsd, by: user.goalBy?.toISOString().slice(0, 10) ?? null };
}

/** The goal, and what all coins are worth now. */
export async function readGoal(userId: string) {
  const [user, worth] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { goalUsd: true, goalBy: true },
    }),
    prisma.asset.aggregate({ where: assetsIn({ userId }), _sum: { valueUsd: true } }),
  ]);
  return { goal: goalOf(user), totalUsd: worth._sum.valueUsd ?? 0 };
}

export async function saveGoal(userId: string, goal: Goal | null) {
  if (goal?.by && Date.parse(`${goal.by}T23:59:59Z`) < Date.now()) {
    throw new ApiError(400, "Choose a day that is still to come");
  }
  const { totalUsd } = await readGoal(userId);
  // The page shows that it is reached already, so that is no news.
  await prisma.user.update({
    where: { id: userId },
    data: goalColumns(goal, goal !== null && totalUsd >= goal.usd),
  });
  return { goal, totalUsd };
}

/** Tell someone once that their goal is reached. */
export async function checkGoal(userId: string, totalUsd: number): Promise<void> {
  const reached: Prisma.UserWhereInput = {
    id: userId,
    goalUsd: { not: null, lte: totalUsd },
    goalReachedAt: null,
  };
  const user = await prisma.user.findFirst({ where: reached, select: { goalUsd: true } });
  if (!user?.goalUsd) return;
  // Only the one that sets it tells about it, even when two overlap.
  const { count } = await prisma.user.updateMany({
    where: { ...reached, goalUsd: user.goalUsd },
    data: { goalReachedAt: new Date() },
  });
  if (count === 0) return;
  await notify({
    userId,
    path: "/portfolio",
    title: "You reached your goal",
    message: `Your coins are worth ${formatUsd(totalUsd)}, and your goal was ${formatUsd(user.goalUsd)}.`,
  });
}
