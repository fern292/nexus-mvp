import type { Holding } from "@/lib/chain";
import {
  DEMO_LONG_TERM,
  DEMO_PURCHASES,
  DEMO_SAVINGS,
  DEMO_WALLET,
  demoToken,
  fallbackPrices,
} from "@/lib/demo";
import { formatUsd, toAmount } from "@/lib/format";
import { getPrices, getPricesOn, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";

const DEMO_TTL_MS = 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function deleteExpiredDemoUsers(): Promise<number> {
  const { count } = await prisma.user.deleteMany({
    where: { isDemo: true, createdAt: { lt: new Date(Date.now() - DEMO_TTL_MS) } },
  });
  return count;
}

/** Rows for the tokens a sample wallet or portfolio holds, already priced. */
function sampleAssets(
  holdings: Holding[],
  prices: PriceMap,
  pricedAt: Date | null,
  now: Date,
  seed: number
) {
  return holdings.map((h, i) => {
    const price = prices.get(h.contract);
    const changedAt = new Date(now.getTime() - (i * 7 + seed * 3 + 2) * 60 * 60 * 1000);
    return {
      ...h,
      priceUsd: price?.usd ?? null,
      valueUsd: price ? toAmount(h.balance, h.decimals) * price.usd : null,
      change24h: price?.change24h ?? null,
      priceUpdatedAt: pricedAt,
      lastUpdated: changedAt,
      // Half of them read as "added", the rest as a balance change.
      createdAt: i % 2 === 0 ? changedAt : new Date(changedAt.getTime() - 9 * DAY_MS),
    };
  });
}

/** Two digits that say something, so that a threshold looks like one a person would type. */
const roundish = (value: number) => Number(value.toPrecision(2));

/** What the coins cost now. `pricedAt` is null for made-up prices, so the next look replaces them. */
async function currentPrices(now: Date): Promise<{ prices: PriceMap; pricedAt: Date | null }> {
  const prices = fallbackPrices();
  try {
    const real = await getPrices([...prices.keys()]);
    if (real.size === 0) return { prices, pricedAt: null };
    return { prices: real, pricedAt: now };
  } catch (err) {
    console.error("[demo] Prices failed:", err instanceof Error ? err.message : err);
    return { prices, pricedAt: null };
  }
}

/** Made-up purchases and a sale of the demo's coins, at what they really cost on those days. */
async function samplePurchases(prices: PriceMap, now: Date) {
  const { symbols, times, sale } = DEMO_PURCHASES;
  const holdings = [...DEMO_WALLET.holdings, ...DEMO_SAVINGS.holdings, ...DEMO_LONG_TERM];
  const contracts = symbols.map((symbol) => demoToken(symbol).contract);
  const bought = await Promise.all(
    [...times, sale].map(async (time, i) => {
      const { daysAgo, factor } = time;
      const isSale = time === sale;
      const day = new Date(now.getTime() - daysAgo * DAY_MS);
      day.setUTCHours(0, 0, 0, 0);
      const then = await getPricesOn(contracts, day).catch(() => new Map<string, number>());
      return contracts.flatMap((contract) => {
        const isSold = contract === demoToken(sale.symbol).contract;
        if (isSale && !isSold) return [];
        // The first time also brought in what was sold later.
        const part = time.part + (i === 0 && isSold ? sale.part : 0);
        const held = holdings
          .filter((h) => h.contract === contract)
          .reduce((sum, h) => sum + toAmount(h.balance, h.decimals), 0);
        const amount = Number((held * part).toFixed(6));
        const today = (prices.get(contract) ?? fallbackPrices().get(contract)!).usd;
        const paidUsd = Number((amount * (then.get(contract) ?? today * factor)).toFixed(2));
        return {
          kind: isSale ? ("SELL" as const) : ("BUY" as const),
          contract,
          boughtOn: day,
          amount,
          paidUsd,
        };
      });
    })
  );
  return bought.flat();
}

/**
 * Give a visitor their own throwaway account, filled with sample portfolios, alerts and history.
 * Everyone gets a separate one, so visitors can't see or undo each other's changes.
 */
export async function createDemoUser(address: string): Promise<{ id: string }> {
  await deleteExpiredDemoUsers();

  const now = new Date();
  const { prices, pricedAt } = await currentPrices(now);
  const samples = (holdings: Holding[], seed: number) =>
    sampleAssets(holdings, prices, pricedAt, now, seed);
  const purchases = await samplePurchases(prices, now);
  const user = await prisma.user.create({
    data: {
      isDemo: true,
      purchases: { create: purchases },
      wallets: {
        create: [{ ...DEMO_WALLET, address }, DEMO_SAVINGS].map((wallet, i) => ({
          address: wallet.address,
          label: wallet.label,
          chainId: 1,
          isPrimary: i === 0,
          lastSyncedAt: now,
          assets: { create: samples(wallet.holdings, i) },
          sample: { create: { holdings: wallet.holdings.map((h) => ({ ...h })) } },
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
      assets: { create: samples(DEMO_LONG_TERM, 4) },
      createdAt: new Date(now.getTime() + 1),
    },
    include: { assets: true },
  });

  const assets = user.wallets.flatMap((w) => w.assets);
  const priceOf = (symbol: string) => {
    const { contract } = demoToken(symbol);
    return (prices.get(contract) ?? fallbackPrices().get(contract)!).usd;
  };
  const watch = (symbol: string) => {
    const { contract, name } = demoToken(symbol);
    return { contract, name, symbol };
  };

  const firedAt = new Date(now.getTime() - 5 * 60 * 60 * 1000);
  const limit = roundish(priceOf("ENJ") * 0.93);
  const fired = await prisma.alert.create({
    data: {
      userId: user.id,
      type: "PRICE_ABOVE",
      ...watch("ENJ"),
      threshold: String(limit),
      armed: false,
      triggeredAt: firedAt,
      createdAt: new Date(now.getTime() - 3 * DAY_MS),
    },
  });
  await prisma.notification.create({
    data: {
      userId: user.id,
      alertId: fired.id,
      title: `Enjin Coin is above ${formatUsd(limit)}`,
      message: `Enjin Coin is at ${formatUsd(limit * 1.01)}. Your alert was set for above ${formatUsd(limit)}.`,
      channel: "INAPP",
      createdAt: firedAt,
    },
  });
  await prisma.alert.createMany({
    data: [
      // Already true, so the visitor's first "Check now" shows an alert firing.
      {
        userId: user.id,
        type: "PRICE_ABOVE",
        ...watch("LINK"),
        threshold: String(roundish(priceOf("LINK") * 0.93)),
      },
      {
        userId: user.id,
        type: "PRICE_BELOW",
        ...watch("ETH"),
        threshold: String(roundish(priceOf("ETH") * 0.88)),
      },
      // Fires when coins arrive that the wallet didn't have before.
      { userId: user.id, type: "NEW_ASSET" },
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

  return { id: user.id };
}
