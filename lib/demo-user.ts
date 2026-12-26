import { DEMO_WALLETS, demoHoldings, demoPrices } from "@/lib/demo";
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

/**
 * Give a visitor their own throwaway account, filled with sample wallets, alerts and history.
 * Everyone gets a separate one, so visitors can't see or undo each other's changes.
 */
export async function createDemoUser(): Promise<{ id: string; address: string }> {
  await deleteExpiredDemoUsers();

  const now = new Date();
  const contracts = DEMO_WALLETS.flatMap((w) => demoHoldings(w.address).map((h) => h.contract));
  const prices = demoPrices(contracts, now.getTime());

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
          assets: {
            create: demoHoldings(wallet.address).map((h, j) => {
              const price = prices.get(h.contract);
              const changedAt = new Date(now.getTime() - (j * 7 + i * 3 + 2) * 60 * 60 * 1000);
              return {
                contract: h.contract,
                symbol: h.symbol,
                name: h.name,
                decimals: h.decimals,
                balance: h.balance,
                priceUsd: price?.usd ?? null,
                valueUsd: price ? toAmount(h.balance, h.decimals) * price.usd : null,
                change24h: price?.change24h ?? null,
                priceUpdatedAt: now,
                lastUpdated: changedAt,
                // Half of them read as "added", the rest as a balance change.
                createdAt: j % 2 === 0 ? changedAt : new Date(changedAt.getTime() - 9 * DAY_MS),
              };
            }),
          },
        })),
      },
    },
    include: { wallets: { include: { assets: true } } },
  });

  const assets = user.wallets.flatMap((w) => w.assets);
  const find = (contract: string) => assets.find((a) => a.contract === contract)!;
  const enj = assets.find((a) => a.symbol === "ENJ")!;
  const aave = assets.find((a) => a.symbol === "AAVE")!;
  const total = assets.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);

  const firedAt = new Date(now.getTime() - 5 * 60 * 60 * 1000);
  const fired = await prisma.alert.create({
    data: {
      userId: user.id,
      type: "PRICE_ABOVE",
      assetId: enj.id,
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
      { userId: user.id, type: "VALUE_DROP", assetId: aave.id, threshold: "10" },
      { userId: user.id, type: "PRICE_BELOW", assetId: find(NATIVE).id, threshold: "1400" },
    ],
  });

  await prisma.portfolioSnapshot.createMany({
    data: Array.from({ length: 30 }, (_, i) => {
      const daysAgo = 30 - i;
      const wave = 0.05 * Math.sin(i / 3.2) + 0.018 * Math.sin(i * 1.7);
      return {
        userId: user.id,
        totalUsd: (total * (0.84 + 0.005 * i + wave)).toFixed(2),
        data: {},
        createdAt: new Date(now.getTime() - daysAgo * DAY_MS),
      };
    }),
  });

  return { id: user.id, address: DEMO_WALLETS[0].address };
}
