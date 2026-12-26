import type { Holding } from "@/lib/chain";
import { DEMO_LONG_TERM, DEMO_WALLETS, demoHoldings, demoPrices } from "@/lib/demo";
import { toAmount } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { NATIVE } from "@/lib/tokens";

const DEMO_TTL_MS = 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function deleteExpiredDemoUsers(): Promise<number> {
  const { count } = await prisma.user.deleteMany({
    where: { isDemo: true, createdAt: { lt: new Date(Date.now() - DEMO_TTL_MS) } },
  });
  return count;
}

/** Rows for the tokens a sample wallet or portfolio holds, already priced. */
function sampleAssets(holdings: Holding[], now: Date, seed: number) {
  const prices = demoPrices(
    holdings.map((h) => h.contract),
    now.getTime()
  );
  return holdings.map((h, i) => {
    const price = prices.get(h.contract);
    const changedAt = new Date(now.getTime() - (i * 7 + seed * 3 + 2) * 60 * 60 * 1000);
    return {
      ...h,
      priceUsd: price?.usd ?? null,
      valueUsd: price ? toAmount(h.balance, h.decimals) * price.usd : null,
      change24h: price?.change24h ?? null,
      priceUpdatedAt: now,
      lastUpdated: changedAt,
      // Half of them read as "added", the rest as a balance change.
      createdAt: i % 2 === 0 ? changedAt : new Date(changedAt.getTime() - 9 * DAY_MS),
    };
  });
}

/**
 * Give a visitor their own throwaway account, filled with sample portfolios, alerts and history.
 * Everyone gets a separate one, so visitors can't see or undo each other's changes.
 */
export async function createDemoUser(): Promise<{ id: string; address: string }> {
  await deleteExpiredDemoUsers();

  const now = new Date();
  const user = await prisma.user.create({
    data: {
      isDemo: true,
      wallets: {
        create: DEMO_WALLETS.map((wallet, i) => ({
          address: wallet.address,
          label: wallet.label,
          chainId: 1,
          isPrimary: i === 0,
          lastSyncedAt: now,
          assets: { create: sampleAssets(demoHoldings(wallet.address), now, i) },
        })),
      },
    },
    include: { wallets: { include: { assets: true } } },
  });
  const synced = await prisma.portfolio.create({
    data: {
      userId: user.id,
      name: "My wallets",
      isSynced: true,
      wallets: { connect: user.wallets.map((w) => ({ id: w.id })) },
      createdAt: now,
    },
  });
  const typed = await prisma.portfolio.create({
    data: {
      userId: user.id,
      name: "Long term",
      assets: { create: sampleAssets(DEMO_LONG_TERM, now, 4) },
      createdAt: new Date(now.getTime() + 1),
    },
    include: { assets: true },
  });

  const assets = user.wallets.flatMap((w) => w.assets);
  const find = (contract: string) => assets.find((a) => a.contract === contract)!;
  const enj = assets.find((a) => a.symbol === "ENJ")!;
  const aave = assets.find((a) => a.symbol === "AAVE")!;

  const token = ({ contract, name, symbol }: typeof enj) => ({ contract, name, symbol });

  const firedAt = new Date(now.getTime() - 5 * 60 * 60 * 1000);
  const fired = await prisma.alert.create({
    data: {
      userId: user.id,
      type: "PRICE_ABOVE",
      ...token(enj),
      threshold: "0.015",
      armed: false,
      triggeredAt: firedAt,
      createdAt: new Date(now.getTime() - 3 * DAY_MS),
    },
  });
  await prisma.notification.create({
    data: {
      userId: user.id,
      alertId: fired.id,
      title: "Enjin Coin is above $0.015",
      message: "Enjin Coin is at $0.0152. Your alert was set for above $0.015.",
      channel: "INAPP",
      createdAt: firedAt,
    },
  });
  await prisma.alert.createMany({
    data: [
      // Already true, so the visitor's first "Run check" shows an alert firing.
      { userId: user.id, type: "VALUE_DROP", ...token(aave), threshold: "10" },
      { userId: user.id, type: "PRICE_BELOW", ...token(find(NATIVE)), threshold: "1400" },
    ],
  });

  const worth = (list: typeof assets) => list.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);
  const history = (portfolioId: string, total: number, seed: number) =>
    // A point a day for three months, then one an hour since yesterday.
    [
      ...Array.from({ length: 89 }, (_, i) => 90 - i),
      ...Array.from({ length: 24 }, (_, i) => (24 - i) / 24),
    ].map((daysAgo) => {
      const day = 30 - daysAgo;
      const wave = 0.05 * Math.sin(day / 3.2 + seed) + 0.018 * Math.sin(day * 1.7);
      return {
        userId: user.id,
        portfolioId,
        // Fades into what the account is worth now.
        value: total * (1 - (0.005 * daysAgo - wave) * Math.min(1, daysAgo / 6)),
        createdAt: new Date(now.getTime() - daysAgo * DAY_MS),
      };
    });
  const wallets = history(synced.id, worth(assets), 0);
  const longTerm = history(typed.id, worth(typed.assets), 2);
  const everything = wallets.map((point, i) => ({
    ...point,
    portfolioId: null,
    value: point.value + longTerm[i].value,
  }));
  await prisma.portfolioSnapshot.createMany({
    data: [...everything, ...wallets, ...longTerm].map(({ value, ...point }) => ({
      ...point,
      totalUsd: value.toFixed(2),
      data: {},
    })),
  });

  return { id: user.id, address: DEMO_WALLETS[0].address };
}
