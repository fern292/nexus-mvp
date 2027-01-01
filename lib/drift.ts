import { WATCHED_USER } from "@/lib/demo-week";
import { formatUsd } from "@/lib/format";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { DRIFT_POINTS, hasDrifted, type Mix, type MixCoin, toTarget } from "@/lib/target-mix";
import { readMix } from "@/lib/targets";
import { logError } from "@/lib/log";

/** A coin has to come back this near before it can be news again, so it can't go back and forth. */
const BACK_POINTS = DRIFT_POINTS - 1;
const MAX_PER_RUN = 25;
const BUDGET_MS = 10_000;

type Wanted = MixCoin & { target: number };
const percent = (n: number) => `${Number(n.toFixed(1))}%`;

/** What to say about coins that just drifted. */
export function describeDrift(coins: Wanted[], totalUsd: number) {
  const [first] = coins;
  if (coins.length === 1) {
    const move = toTarget(first, first.target, totalUsd);
    return {
      title: `${first.coin.name} drifted from your target`,
      message:
        `${first.coin.name} is ${percent(first.share)} of your coins now, and you want ` +
        `${percent(first.target)}. ${move > 0 ? "Buy" : "Sell"} ${formatUsd(Math.abs(move))} to get there.`,
    };
  }
  const list = coins.map(
    (c) => `${c.coin.name} ${percent(c.share)} instead of ${percent(c.target)}`
  );
  return {
    title: `${coins.length} coins drifted from your target mix`,
    message: `${list.join(", ")}.`,
  };
}

/** Remember which coins are far off, and return the ones that weren't before. */
export async function noteDrift(userId: string, { coins, totalUsd }: Mix): Promise<Wanted[]> {
  const wanted = coins.filter((c): c is Wanted => c.target !== null);
  if (wanted.length === 0 || totalUsd <= 0) return [];
  const contracts = wanted.map((c) => c.coin.contract);
  // While the price of one is missing, it would seem to be gone and all others to have grown.
  const unpriced = await prisma.asset.count({
    where: {
      OR: [{ wallet: { userId } }, { portfolio: { userId } }],
      contract: { in: contracts },
      balance: { not: "0" },
      priceUsd: null,
    },
  });
  if (unpriced > 0) return [];

  const near = wanted.filter((c) => Math.abs(c.share - c.target) < BACK_POINTS);
  await prisma.target.updateMany({
    where: { userId, isFar: true, contract: { in: near.map((c) => c.coin.contract) } },
    data: { isFar: false },
  });
  const fresh: Wanted[] = [];
  for (const coin of wanted.filter((c) => hasDrifted(c.share, c.target))) {
    // Only the run that sets it tells about it, even when two overlap.
    const { count } = await prisma.target.updateMany({
      where: { userId, contract: coin.coin.contract, percent: coin.target, isFar: false },
      data: { isFar: true },
    });
    if (count > 0) fresh.push(coin);
  }
  return fresh;
}

/** Tell people about coins that drifted from the mix they want. Returns how many were told. */
export async function sendDriftAlerts(): Promise<number> {
  const started = Date.now();
  const users = await prisma.user.findMany({
    where: { ...WATCHED_USER, driftCheckedAt: { not: null }, targets: { some: {} } },
    // Whoever doesn't fit in one run goes first in the next.
    orderBy: { driftCheckedAt: "asc" },
    take: MAX_PER_RUN,
    select: { id: true },
  });
  let sent = 0;
  for (const { id } of users) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      // Not `update`: it may have been switched off in the meantime.
      const { count } = await prisma.user.updateMany({
        where: { id, driftCheckedAt: { not: null } },
        data: { driftCheckedAt: new Date() },
      });
      if (count === 0) continue;
      const mix = await readMix(id);
      const fresh = await noteDrift(id, mix);
      if (fresh.length === 0) continue;
      await notify({
        userId: id,
        path: "/portfolio/targets",
        ...describeDrift(fresh, mix.totalUsd),
      });
      sent++;
    } catch (err) {
      logError("[drift] Failed:", err);
    }
  }
  return sent;
}
