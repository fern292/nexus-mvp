import { getHoldings, type HoldingsResult } from "@/lib/chain";
import { demoHoldings } from "@/lib/demo";
import { formatBalance, toAmount } from "@/lib/format";
import { fetchPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { notifyNewAssets } from "@/lib/alert-checker";
import { KNOWN_TOKENS, NATIVE } from "@/lib/tokens";

const SYNC_COOLDOWN_MS = 30_000;
const PRICE_MAX_AGE_MS = 60_000;
const SNAPSHOT_INTERVAL_MS = 60 * 60 * 1000;

const KNOWN = new Set([NATIVE, ...KNOWN_TOKENS.map((t) => t.contract)]);

export interface SyncResult {
  walletId: string;
  address: string;
  status: "success" | "skipped" | "error";
  added: number;
  updated: number;
  removed: number;
  message?: string;
}

/** Read one wallet from Ethereum and store what changed. A failed read changes no balances. */
export async function syncWallet(walletId: string): Promise<SyncResult> {
  const wallet = await prisma.wallet.findUniqueOrThrow({
    where: { id: walletId },
    include: { user: { select: { isDemo: true } }, assets: true },
  });
  const result: SyncResult = {
    walletId,
    address: wallet.address,
    status: "success",
    added: 0,
    updated: 0,
    removed: 0,
  };

  // Claim the wallet in the database, so overlapping requests and instances sync it once.
  const claim = await prisma.wallet.updateMany({
    where: {
      id: walletId,
      OR: [
        { syncStartedAt: null },
        { syncStartedAt: { lt: new Date(Date.now() - SYNC_COOLDOWN_MS) } },
      ],
    },
    data: { syncStartedAt: new Date() },
  });
  if (claim.count === 0) {
    return { ...result, status: "skipped", message: "Synced less than 30 seconds ago" };
  }

  let read: HoldingsResult;
  try {
    read = wallet.user.isDemo
      ? { holdings: demoHoldings(wallet.address), unread: [] }
      : await getHoldings(wallet.address);
  } catch (err) {
    console.error("[sync] Reading balances failed:", err instanceof Error ? err.message : err);
    const message = "Couldn't reach Ethereum. Your last balances are still shown.";
    await prisma.wallet.update({ where: { id: walletId }, data: { syncError: message } });
    return { ...result, status: "error", message };
  }

  let prices: PriceMap = new Map();
  let pricesFailed = false;
  try {
    prices = await fetchPrices(
      read.holdings.map((h) => h.contract),
      wallet.user.isDemo
    );
  } catch (err) {
    console.error("[sync] Reading prices failed:", err instanceof Error ? err.message : err);
    pricesFailed = true;
  }

  // Tokens we don't know and that nobody prices are almost always spam airdrops.
  const holdings = read.holdings.filter(
    (h) =>
      KNOWN.has(h.contract) ||
      prices.has(h.contract) ||
      (pricesFailed && wallet.assets.some((a) => a.contract === h.contract))
  );

  const now = new Date();
  const existing = new Map(wallet.assets.map((a) => [a.contract, a]));
  const added: string[] = [];

  for (const h of holdings) {
    const before = existing.get(h.contract);
    const price = prices.get(h.contract);
    const usd = price?.usd ?? (pricesFailed ? (before?.priceUsd ?? null) : null);
    const data = {
      name: h.name,
      symbol: h.symbol,
      decimals: h.decimals,
      balance: h.balance,
      valueUsd: usd === null ? null : toAmount(h.balance, h.decimals) * usd,
      ...(pricesFailed
        ? {}
        : { priceUsd: usd, change24h: price?.change24h ?? null, priceUpdatedAt: now }),
    };

    if (!before) {
      await prisma.asset.create({
        data: { ...data, walletId, contract: h.contract, chainId: 1, lastUpdated: now },
      });
      added.push(`${formatBalance(h.balance, h.decimals)} ${h.symbol || h.name || h.contract}`);
      result.added++;
    } else {
      const changed = before.balance !== h.balance;
      if (changed && before.balance === "0") {
        added.push(`${formatBalance(h.balance, h.decimals)} ${h.symbol || h.name || h.contract}`);
      }
      await prisma.asset.update({
        where: { id: before.id },
        data: { ...data, ...(changed ? { lastUpdated: now } : {}) },
      });
      if (changed) result.updated++;
    }
  }

  const held = new Set(holdings.map((h) => h.contract));
  const unread = new Set(read.unread);
  for (const asset of wallet.assets) {
    if (held.has(asset.contract) || unread.has(asset.contract)) continue;
    if (unread.has("*") && !KNOWN.has(asset.contract)) continue;
    if (asset.balance === "0") continue;

    const alerts = await prisma.alert.count({ where: { assetId: asset.id } });
    if (alerts > 0) {
      // Keep the row: price alerts on a token should outlive selling it.
      await prisma.asset.update({
        where: { id: asset.id },
        data: { balance: "0", valueUsd: 0, lastUpdated: now },
      });
    } else {
      await prisma.asset.delete({ where: { id: asset.id } });
    }
    result.removed++;
  }

  await prisma.wallet.update({
    where: { id: walletId },
    data: { lastSyncedAt: now, syncError: null },
  });

  // Everything is "new" on the first sync, which is not worth an alert.
  if (wallet.lastSyncedAt && added.length > 0) await notifyNewAssets(wallet.userId, added);

  await takeSnapshot(wallet.userId);
  if (pricesFailed) result.message = "Balances are up to date, but prices couldn't be refreshed.";
  return result;
}

/** Refresh prices older than a minute. Keeps the stored ones when the price service is down. */
export async function refreshPrices(userId: string): Promise<void> {
  const assets = await prisma.asset.findMany({
    where: {
      wallet: { userId },
      OR: [
        { priceUpdatedAt: null },
        { priceUpdatedAt: { lt: new Date(Date.now() - PRICE_MAX_AGE_MS) } },
      ],
    },
    select: {
      id: true,
      contract: true,
      balance: true,
      decimals: true,
      wallet: { select: { user: { select: { isDemo: true } } } },
    },
  });
  if (assets.length === 0) return;

  let prices: PriceMap;
  try {
    prices = await fetchPrices(
      assets.map((a) => a.contract),
      assets[0].wallet.user.isDemo
    );
  } catch (err) {
    console.error("[prices] Refresh failed:", err instanceof Error ? err.message : err);
    return;
  }

  const now = new Date();
  const priced = assets.filter((a) => prices.has(a.contract));
  await prisma.$transaction(
    priced.map((a) => {
      const price = prices.get(a.contract)!;
      return prisma.asset.update({
        where: { id: a.id },
        data: {
          priceUsd: price.usd,
          change24h: price.change24h,
          valueUsd: toAmount(a.balance, a.decimals) * price.usd,
          priceUpdatedAt: now,
        },
      });
    })
  );
}

/** Record the portfolio's value, at most one point an hour. */
export async function takeSnapshot(userId: string): Promise<void> {
  const { _sum, _count } = await prisma.asset.aggregate({
    where: { wallet: { userId } },
    _sum: { valueUsd: true },
    _count: true,
  });
  if (_count === 0) return;

  const totalUsd = (_sum.valueUsd ?? 0).toFixed(2);
  const latest = await prisma.portfolioSnapshot.findFirst({
    where: { userId, createdAt: { gt: new Date(Date.now() - SNAPSHOT_INTERVAL_MS) } },
    orderBy: { createdAt: "desc" },
  });
  if (latest) {
    await prisma.portfolioSnapshot.update({ where: { id: latest.id }, data: { totalUsd } });
  } else {
    await prisma.portfolioSnapshot.create({ data: { userId, totalUsd, data: {} } });
  }
}

export interface PortfolioSummary {
  totalUsd: number;
  change24hUsd: number;
  change24hPercent: number;
  tokenCount: number;
  walletCount: number;
  activeAlerts: number;
  unreadNotifications: number;
  lastSyncAt: Date | null;
}

export async function getSummary(userId: string): Promise<PortfolioSummary> {
  const [assets, wallets, activeAlerts, unreadNotifications] = await Promise.all([
    prisma.asset.findMany({
      where: { wallet: { userId }, balance: { not: "0" } },
      select: { contract: true, valueUsd: true, change24h: true },
    }),
    prisma.wallet.findMany({ where: { userId }, select: { lastSyncedAt: true } }),
    prisma.alert.count({ where: { userId, isActive: true } }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  let totalUsd = 0;
  let yesterdayUsd = 0;
  for (const { valueUsd, change24h } of assets) {
    if (valueUsd === null) continue;
    totalUsd += valueUsd;
    const factor = 1 + (change24h ?? 0) / 100;
    yesterdayUsd += factor > 0 ? valueUsd / factor : valueUsd;
  }

  const synced = wallets
    .map((w) => w.lastSyncedAt?.getTime())
    .filter((t): t is number => t !== undefined);

  return {
    totalUsd,
    change24hUsd: totalUsd - yesterdayUsd,
    change24hPercent: yesterdayUsd > 0 ? (totalUsd / yesterdayUsd - 1) * 100 : 0,
    tokenCount: new Set(assets.map((a) => a.contract)).size,
    walletCount: wallets.length,
    activeAlerts,
    unreadNotifications,
    lastSyncAt: synced.length > 0 ? new Date(Math.max(...synced)) : null,
  };
}
