import type { Prisma } from "@prisma/client";
import { getHoldings, type Holding, type HoldingsResult } from "@/lib/chain";
import { fallbackPrices } from "@/lib/demo";
import { readSampleWallet } from "@/lib/demo-wallet";
import { formatBalance, toAmount } from "@/lib/format";
import { addUpGains, readGains, type TotalGain } from "@/lib/gains";
import { announce } from "@/lib/live";
import { getPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { runAfter } from "@/lib/run-after";
import { assetsIn, walletsIn, withLock, type Scope } from "@/lib/scope";
import { notifyNewAssets } from "@/lib/alert-checker";
import { KNOWN_TOKENS, NATIVE } from "@/lib/tokens";
import { watchWallets } from "@/lib/wallet-events";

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

/** Less than a cent is dust, which scammers send so that their address shows up in a history. */
const MIN_ARRIVAL_USD = 0.01;
const REPEAT_MS = 10 * 60 * 1000;

async function recordArrivals(walletId: string, arrived: Prisma.ArrivalCreateManyInput[]) {
  if (arrived.length === 0) return;
  // An Ethereum node that lags behind can show an old balance for a moment. When the newer one
  // comes back, that is the same arrival and not another.
  const recent = await prisma.arrival.findMany({
    where: { walletId, createdAt: { gt: new Date(Date.now() - REPEAT_MS) } },
    select: { contract: true, balance: true },
  });
  const isRepeat = (a: Prisma.ArrivalCreateManyInput) =>
    recent.some((r) => r.contract === a.contract && r.balance === a.balance);
  await prisma.arrival.createMany({ data: arrived.filter((a) => !isRepeat(a)) });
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
  let sample: Holding[] | null;
  try {
    sample = wallet.user.isDemo ? await readSampleWallet(walletId) : null;
    read = sample ? { holdings: sample, unread: [] } : await getHoldings(wallet.address);
  } catch (err) {
    console.error("[sync] Reading balances failed:", err instanceof Error ? err.message : err);
    const message = "Couldn't reach Ethereum. Your last balances are still shown.";
    await prisma.wallet.update({ where: { id: walletId }, data: { syncError: message } });
    return { ...result, status: "error", message };
  }

  let prices: PriceMap = new Map();
  let pricesFailed = false;
  try {
    prices = await getPrices(read.holdings.map((h) => h.contract));
  } catch (err) {
    console.error("[sync] Reading prices failed:", err instanceof Error ? err.message : err);
    pricesFailed = true;
  }
  if (sample) {
    // The demo has to show coins arriving, also while nobody can say what they cost.
    const priced = new Set(wallet.assets.filter((a) => a.priceUsd !== null).map((a) => a.contract));
    for (const [contract, price] of fallbackPrices()) {
      if (!prices.has(contract) && !priced.has(contract)) prices.set(contract, price);
    }
  }

  // Tokens we don't know and that nobody prices are almost always spam airdrops.
  const holdings = read.holdings.filter(
    (h) =>
      KNOWN.has(h.contract) ||
      prices.has(h.contract) ||
      (pricesFailed && wallet.assets.some((a) => a.contract === h.contract))
  );

  const kept = new Set(holdings.map((h) => h.contract));
  const unseen = [
    ...read.unread,
    ...read.holdings.map((h) => h.contract).filter((contract) => !kept.has(contract)),
  ];
  /** Not there at the last sync, as opposed to there but unread or taken for spam. */
  const wasAbsent = (contract: string) =>
    !wallet.unseen.includes(contract) && (KNOWN.has(contract) || !wallet.unseen.includes("*"));

  const now = new Date();
  const existing = new Map(wallet.assets.map((a) => [a.contract, a]));
  const added: string[] = [];
  const arrived: Prisma.ArrivalCreateManyInput[] = [];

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

    const gained = BigInt(h.balance) - BigInt(before?.balance ?? 0);
    const gainedUsd = usd === null ? 0 : toAmount(gained.toString(), h.decimals) * usd;
    if (gainedUsd >= MIN_ARRIVAL_USD && (before || wasAbsent(h.contract))) {
      arrived.push({
        userId: wallet.userId,
        walletId,
        contract: h.contract,
        symbol: h.symbol,
        name: h.name,
        decimals: h.decimals,
        amount: gained.toString(),
        balance: h.balance,
        valueUsd: gainedUsd,
      });
    }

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
    await prisma.asset.delete({ where: { id: asset.id } });
    // Sold ones used to stay at zero while an alert watched them. Those were counted back then.
    if (asset.balance !== "0") result.removed++;
  }

  await prisma.wallet.update({
    where: { id: walletId },
    data: { lastSyncedAt: now, syncError: null, unseen },
  });

  // Everything is "new" on the first sync, which is not worth an alert.
  if (wallet.lastSyncedAt) {
    if (added.length > 0) await notifyNewAssets(wallet.userId, added);
    await recordArrivals(walletId, arrived);
  } else if (!wallet.user.isDemo) runAfter(watchWallets);

  await takeSnapshot(wallet.userId);
  if (result.added + result.updated + result.removed > 0) announce(wallet.userId, "holdings");
  if (pricesFailed) result.message = "Balances are up to date, but prices couldn't be refreshed.";
  return result;
}

/**
 * Refresh prices older than a minute and record what everything is worth. Keeps the stored
 * prices when the price service is down.
 */
export async function refreshPrices(userId: string): Promise<void> {
  const assets = await prisma.asset.findMany({
    where: {
      AND: [
        assetsIn({ userId }),
        {
          OR: [
            { priceUpdatedAt: null },
            { priceUpdatedAt: { lt: new Date(Date.now() - PRICE_MAX_AGE_MS) } },
          ],
        },
      ],
    },
    select: { id: true, contract: true, balance: true, decimals: true },
    orderBy: { id: "asc" },
  });
  if (assets.length === 0) return;

  let prices: PriceMap;
  try {
    prices = await getPrices(assets.map((a) => a.contract));
  } catch (err) {
    console.error("[prices] Refresh failed:", err instanceof Error ? err.message : err);
    return;
  }

  const now = new Date();
  const priced = assets.filter((a) => prices.has(a.contract));
  await prisma.$transaction(
    priced.map((a) => {
      const price = prices.get(a.contract)!;
      // Not `update`: the token may have been removed while its price was on the way.
      return prisma.asset.updateMany({
        where: { id: a.id, balance: a.balance },
        data: {
          priceUsd: price.usd,
          change24h: price.change24h,
          valueUsd: toAmount(a.balance, a.decimals) * price.usd,
          priceUpdatedAt: now,
        },
      });
    })
  );
  if (priced.length > 0) await takeSnapshot(userId);
}

/** Record the value of everything and of each portfolio, at most one point an hour. */
export async function takeSnapshot(userId: string): Promise<void> {
  await withLock(userId, async (tx) => {
    const assets = await tx.asset.findMany({
      where: assetsIn({ userId }),
      select: { walletId: true, portfolioId: true, valueUsd: true },
    });
    const portfolios = await tx.portfolio.findMany({
      where: { userId },
      select: { id: true, isSynced: true, wallets: { select: { id: true } } },
    });
    const recent = await tx.portfolioSnapshot.findMany({
      where: { userId, createdAt: { gt: new Date(Date.now() - SNAPSHOT_INTERVAL_MS) } },
      orderBy: { createdAt: "asc" },
      select: { id: true, portfolioId: true },
    });
    const latest = new Map(recent.map((s) => [s.portfolioId, s.id]));

    const record = async (portfolioId: string | null, held: typeof assets) => {
      const totalUsd = held.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0).toFixed(2);
      const id = latest.get(portfolioId);
      if (id) await tx.portfolioSnapshot.update({ where: { id }, data: { totalUsd } });
      else if (held.length > 0) {
        await tx.portfolioSnapshot.create({ data: { userId, portfolioId, totalUsd, data: {} } });
      }
    };
    await record(null, assets);
    for (const { id, isSynced, wallets } of portfolios) {
      const inside = new Set(wallets.map((w) => w.id));
      await record(
        id,
        assets.filter((a) => (isSynced ? inside.has(a.walletId ?? "") : a.portfolioId === id))
      );
    }
  });
}

export interface Totals {
  totalUsd: number;
  change24hUsd: number;
  change24hPercent: number;
  tokenCount: number;
}

/** Add up holdings. The 24-hour change assumes the same tokens were held yesterday. */
export function addUp(
  assets: Array<{ contract: string; valueUsd: number | null; change24h: number | null }>
): Totals {
  let totalUsd = 0;
  let yesterdayUsd = 0;
  for (const { valueUsd, change24h } of assets) {
    if (valueUsd === null) continue;
    totalUsd += valueUsd;
    const factor = 1 + (change24h ?? 0) / 100;
    yesterdayUsd += factor > 0 ? valueUsd / factor : valueUsd;
  }
  return {
    totalUsd,
    change24hUsd: totalUsd - yesterdayUsd,
    change24hPercent: yesterdayUsd > 0 ? (totalUsd / yesterdayUsd - 1) * 100 : 0,
    tokenCount: new Set(assets.map((a) => a.contract)).size,
  };
}

export interface PortfolioSummary extends Totals {
  walletCount: number;
  activeAlerts: number;
  unreadNotifications: number;
  lastSyncAt: Date | null;
  /** Since the coins were bought. Null when no purchase was written down. */
  gain: TotalGain | null;
  /** What sales made. Null when nothing was sold, and for a single portfolio. */
  takenUsd: number | null;
}

export async function getSummary(scope: Scope): Promise<PortfolioSummary> {
  const { userId } = scope;
  const [assets, wallets, activeAlerts, unreadNotifications, gains] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn(scope)], balance: { not: "0" } },
      select: {
        contract: true,
        balance: true,
        decimals: true,
        priceUsd: true,
        valueUsd: true,
        change24h: true,
      },
    }),
    prisma.wallet.findMany({ where: walletsIn(scope), select: { lastSyncedAt: true } }),
    prisma.alert.count({ where: { userId, isActive: true } }),
    prisma.notification.count({ where: { userId, read: false } }),
    readGains(userId),
  ]);

  const synced = wallets
    .map((w) => w.lastSyncedAt?.getTime())
    .filter((t): t is number => t !== undefined);

  return {
    ...addUp(assets),
    walletCount: wallets.length,
    activeAlerts,
    unreadNotifications,
    lastSyncAt: synced.length > 0 ? new Date(Math.max(...synced)) : null,
    gain: addUpGains(assets, gains.gainOf),
    // Sales are of a coin and not of a portfolio, so they only count for everything together.
    takenUsd: scope.portfolioId ? null : gains.takenUsd,
  };
}
