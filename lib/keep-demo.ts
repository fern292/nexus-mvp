import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api-error";
import { FIRST_PORTFOLIO } from "@/lib/config";
import { toAmount } from "@/lib/format";

/** What a demo started with. Kept with the account, as the visitor's own things come in between. */
export interface Samples {
  portfolios: string[];
  /** In the portfolio kept by hand: the coin and how much of it. */
  coins: Array<[contract: string, amount: number]>;
  trades: string[];
  alerts: string[];
  goal: string;
}

interface Trade {
  kind: string;
  contract: string;
  boughtOn: Date;
  amount: number;
  paidUsd: number;
  isReward: boolean;
}

/** The same for a sample and for its row, until someone changes something about it. */
export const tradeKey = (t: Trade) =>
  [t.kind, t.contract, t.boughtOn.toISOString().slice(0, 10), t.amount, t.paidUsd, t.isReward].join(
    "|"
  );
export const alertKey = (a: {
  type: string;
  contract?: string | null;
  threshold?: unknown;
}): string => [a.type, a.contract ?? "", a.threshold == null ? "" : Number(a.threshold)].join("|");
export const goalKey = (usd: number | null, by: Date | null) =>
  [usd ?? "", by?.toISOString().slice(0, 10) ?? ""].join("|");

/** The rows that are samples. Of several equal ones, no more than there were. */
function findSamples<T>(rows: T[], samples: string[], key: (row: T) => string): T[] {
  const left = Map.groupBy(samples, (s) => s);
  return rows.filter((row) => left.get(key(row))?.pop() !== undefined);
}

/** Written the way Asset.balance is. */
const toBalance = (amount: number, decimals: number) =>
  new Prisma.Decimal(amount.toPrecision(15)).mul(new Prisma.Decimal(10).pow(decimals)).toFixed(0);

/**
 * Turn a demo into an account like any other. What the visitor added or changed stays. The pretend
 * coins go, with everything that came with them, so that nobody takes them for their own.
 */
export async function keepDemo(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
  const samples = user.samples as unknown as Samples | null;
  if (!user.isDemo || !samples) {
    throw new ApiError(409, "This demo can't be kept. Open a new one first.");
  }
  const portfolios = await tx.portfolio.findMany({
    where: { userId },
    include: { assets: true, wallets: { include: { sample: true } } },
  });
  // Their value over time was mostly that of the pretend coins.
  const pretend = portfolios.filter(
    (p) => samples.portfolios.includes(p.name) || p.wallets.some((w) => w.sample)
  );
  await tx.portfolioSnapshot.deleteMany({
    where: {
      userId,
      OR: [{ portfolioId: null }, { portfolioId: { in: pretend.map((p) => p.id) } }],
    },
  });

  const trades = findSamples(
    await tx.purchase.findMany({ where: { userId } }),
    samples.trades,
    tradeKey
  );
  await tx.purchase.deleteMany({ where: { id: { in: trades.map((t) => t.id) } } });
  const alerts = findSamples(
    await tx.alert.findMany({ where: { userId } }),
    samples.alerts,
    alertKey
  );
  const alertIds = { in: alerts.map((a) => a.id) };
  await tx.notification.deleteMany({ where: { userId, alertId: alertIds } });
  await tx.alert.deleteMany({ where: { id: alertIds } });
  // It remembers the highest number so far, which the pretend coins helped to reach.
  await tx.alert.updateMany({
    where: { userId, type: "TOTAL_ROUND" },
    data: { condition: Prisma.DbNull },
  });

  // Coins in a portfolio kept by hand. Buying more of one adds to the amount that was there.
  for (const { id, name, assets } of pretend) {
    if (!samples.portfolios.includes(name)) continue;
    const own = await tx.purchase.findMany({ where: { userId, portfolioId: id } });
    for (const asset of assets) {
      const sample = samples.coins.find(([contract]) => contract === asset.contract)?.[1];
      if (sample === undefined) continue;
      const added = own
        .filter((t) => t.contract === asset.contract)
        .reduce((sum, t) => sum + (t.kind === "SELL" ? -t.amount : t.amount), 0);
      const has = toAmount(asset.balance, asset.decimals);
      // Another amount was typed in by the visitor, so that one is theirs.
      if (Math.abs(has - sample - added) > sample * 1e-6) continue;
      if (added <= 0) await tx.asset.delete({ where: { id: asset.id } });
      else {
        await tx.asset.update({
          where: { id: asset.id },
          data: {
            balance: toBalance(added, asset.decimals),
            valueUsd: asset.priceUsd === null ? null : asset.priceUsd * added,
          },
        });
      }
    }
  }

  await tx.wallet.deleteMany({ where: { userId, sample: { isNot: null } } });
  await tx.portfolio.updateMany({
    where: { userId, wallets: { none: {} } },
    data: { isSynced: false },
  });
  await tx.portfolio.deleteMany({
    where: {
      userId,
      name: { in: samples.portfolios },
      wallets: { none: {} },
      assets: { none: {} },
      purchases: { none: {} },
    },
  });
  if ((await tx.portfolio.count({ where: { userId } })) === 0) {
    await tx.portfolio.create({ data: { userId, name: FIRST_PORTFOLIO } });
  }
  // Feedback names nobody, also not an account with an email address.
  await tx.feedback.updateMany({
    where: { visitorId: userId },
    data: { visitorId: randomUUID() },
  });
  await tx.user.update({
    where: { id: userId },
    data: {
      isDemo: false,
      samples: Prisma.DbNull,
      ...(goalKey(user.goalUsd, user.goalBy) === samples.goal && {
        goalUsd: null,
        goalBy: null,
        goalReachedAt: null,
      }),
    },
  });
}
