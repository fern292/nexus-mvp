import type { Prisma } from "@prisma/client";
import { getHoldings, spotOf, type Holding } from "@/lib/chain";
import { fallbackPrices } from "@/lib/demo";
import { readSampleWallet } from "@/lib/demo-wallet";
import { formatBalance, toAmount } from "@/lib/format";
import { checkGoal } from "@/lib/goal";
import { addUpGains, readGains, type TotalGain } from "@/lib/gains";
import { announce } from "@/lib/live";
import { getPrices, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { runAfter } from "@/lib/run-after";
import { assetsIn, walletsIn, withLock, type Scope } from "@/lib/scope";
import { notifyNewAssets } from "@/lib/alert-checker";
import { findLeft, warnAboutLeft } from "@/lib/coins-left";
import { stakedWith } from "@/lib/earning";
import { placeOf, readCoinWallet } from "@/lib/coin-wallets";
import {
  BITCOIN,
  elsewhere,
  ETHEREUM,
  NETWORKS,
  owedCoin,
  PLACE_IDS,
  SOLANA,
} from "@/lib/networks";
import { NATIVE } from "@/lib/tokens";
import { watchWallets } from "@/lib/wallet-events";
import { logError } from "@/lib/log";

const SYNC_COOLDOWN_MS = 30_000;
const PRICE_MAX_AGE_MS = 60_000;
const SNAPSHOT_INTERVAL_MS = 60 * 60 * 1000;

const KNOWN = new Set([
  NATIVE,
  BITCOIN.native.contract,
  SOLANA.native.contract,
  ...NETWORKS.flatMap((n) => n.tokens.map((t) => t.contract)),
]);

/** A coin on one network. The same coin on another one is a balance of its own. */
const slot = (chainId: number, spot: string) =>
  chainId === ETHEREUM.id ? spot : `${chainId} ${spot}`;
const slotOf = (a: { chainId: number; contract: string; lentOn?: string | null }) =>
  slot(a.chainId, spotOf(a.contract, a.lentOn));

/** A day of interest is far less than this part of the coins. More is a deposit. */
const INTEREST_PARTS = BigInt(1000);

interface NetworkRead {
  chainId: number;
  /** Null when the network couldn't be reached. */
  holdings: Holding[] | null;
  unread: string[];
}

/**
 * Read a wallet on every network its address is for. Throws when Ethereum can't be reached, or the
 * one network of any other wallet.
 */
async function readNetworks(address: string): Promise<NetworkRead[]> {
  const place = placeOf(address);
  if (place) {
    return [{ chainId: place.id, holdings: await readCoinWallet(address, place), unread: [] }];
  }
  return Promise.all(
    NETWORKS.map(async (network) => {
      const read = getHoldings(address, network);
      if (network === ETHEREUM) return { chainId: network.id, ...(await read) };
      return read.then(
        (result) => ({ chainId: network.id, ...result }),
        (err) => {
          logError(`[sync] Reading ${network.name} failed:`, err);
          return { chainId: network.id, holdings: null, unread: [] };
        }
      );
    })
  );
}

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

/** Read one wallet from every network and store what changed. A failed read changes no balances. */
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

  let reads: NetworkRead[];
  let sample: Holding[] | null;
  try {
    sample = wallet.user.isDemo ? await readSampleWallet(walletId) : null;
    reads = sample
      ? [{ chainId: ETHEREUM.id, holdings: sample, unread: [] }]
      : await readNetworks(wallet.address);
  } catch (err) {
    logError("[sync] Reading balances failed:", err);
    const network = placeOf(wallet.address)?.name ?? ETHEREUM.name;
    const message = `Couldn't reach ${network}. Your last balances are still shown.`;
    await prisma.wallet.update({ where: { id: walletId }, data: { syncError: message } });
    return { ...result, status: "error", message };
  }

  const found = reads.flatMap(({ chainId, holdings }) =>
    (holdings ?? []).map((h) => ({ ...h, chainId, slot: slotOf({ ...h, chainId }) }))
  );

  let prices: PriceMap = new Map();
  let pricesFailed = false;
  try {
    prices = await getPrices(found.map((h) => h.contract));
  } catch (err) {
    logError("[sync] Reading prices failed:", err);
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
  const holdings = found.filter(
    (h) =>
      KNOWN.has(h.contract) ||
      prices.has(h.contract) ||
      (pricesFailed && wallet.assets.some((a) => a.contract === h.contract))
  );

  const unreached = reads.filter((r) => r.holdings === null).map((r) => r.chainId);
  const unread = new Set(reads.flatMap((r) => r.unread.map((key) => slot(r.chainId, key))));
  const held = new Set(holdings.map((h) => h.slot));
  const unseen = [
    ...unread,
    ...found.map((h) => h.slot).filter((key) => !held.has(key)),
    // What was known about a network that didn't answer still holds.
    ...wallet.unseen.filter((key) => unreached.some((id) => key.startsWith(`${id} `))),
  ];
  /** Not there at the last sync, as opposed to there but unread or taken for spam. */
  const wasAbsent = (h: (typeof holdings)[number]) =>
    !wallet.unseen.includes(h.slot) &&
    (KNOWN.has(h.contract) || !wallet.unseen.includes(slot(h.chainId, "*")));
  /** Everything is "new" the first time a network is read, which is not worth telling. */
  const isFirstLook = (chainId: number) =>
    chainId !== ETHEREUM.id && !wallet.networks.includes(chainId);
  const describe = (h: (typeof holdings)[number], amount = h.balance) => {
    const network = elsewhere(h.chainId, h.contract);
    const text = `${formatBalance(amount, h.decimals)} ${h.symbol || h.name || h.contract}`;
    return network ? `${text} on ${network}` : text;
  };

  const now = new Date();
  const existing = new Map(wallet.assets.map((a) => [slotOf(a), a]));
  /** What came back from being lent out, which is no arrival. */
  const returned = (h: (typeof holdings)[number]) => {
    const isLent = (a: { chainId: number; contract: string; lentOn?: string | null }) =>
      a.lentOn && a.chainId === h.chainId && a.contract === h.contract;
    const sum = (list: Array<{ balance: string }>) =>
      list.reduce((total, a) => total + BigInt(a.balance), BigInt(0));
    const less = sum(wallet.assets.filter(isLent)) - sum(holdings.filter(isLent));
    return less > BigInt(0) ? less : BigInt(0);
  };
  const added: string[] = [];
  const arrived: Prisma.ArrivalCreateManyInput[] = [];
  const received: string[] = [];

  for (const h of holdings) {
    const before = existing.get(h.slot);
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

    const grown = BigInt(h.balance) - BigInt(before?.balance ?? 0);
    const gained = h.lentOn ? grown : grown - returned(h);
    // Lending a coin or paying back a loan brings nothing new.
    const isLending = Boolean(h.lentOn) || owedCoin(h.contract) !== null;
    const gainedUsd = usd === null ? 0 : toAmount(gained.toString(), h.decimals) * usd;
    const isNews = !isLending && !isFirstLook(h.chainId) && (before || wasAbsent(h));
    if (gainedUsd >= MIN_ARRIVAL_USD && isNews) {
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
      received.push(describe(h, gained.toString()));
    }

    if (!before) {
      await prisma.asset.create({
        data: {
          ...data,
          walletId,
          contract: h.contract,
          chainId: h.chainId,
          lentOn: h.lentOn,
          lastUpdated: now,
        },
      });
      if (!isLending && !isFirstLook(h.chainId)) added.push(describe(h));
      result.added++;
    } else {
      const isInterest =
        isLending && grown >= BigInt(0) && grown * INTEREST_PARTS < BigInt(before.balance);
      const changed = before.balance !== h.balance && !isInterest;
      if (changed && !isLending && before.balance === "0") {
        added.push(describe(h));
      }
      await prisma.asset.update({
        where: { id: before.id },
        data: { ...data, ...(changed ? { lastUpdated: now } : {}) },
      });
      if (changed) result.updated++;
    }
  }

  for (const asset of wallet.assets) {
    if (unreached.includes(asset.chainId)) continue;
    const key = slotOf(asset);
    if (held.has(key) || unread.has(key)) continue;
    if (unread.has(slot(asset.chainId, "*")) && !KNOWN.has(asset.contract)) continue;
    await prisma.asset.delete({ where: { id: asset.id } });
    // Sold ones used to stay at zero while an alert watched them. Those were counted back then.
    if (asset.balance !== "0") result.removed++;
  }

  await prisma.wallet.update({
    where: { id: walletId },
    data: {
      lastSyncedAt: now,
      syncError:
        unreached.length > 0
          ? `Couldn't reach ${unreached.map((id) => elsewhere(id)).join(" and ")}. What you have there may be out of date.`
          : null,
      unseen,
      networks: PLACE_IDS.filter(
        (id) =>
          wallet.networks.includes(id) ||
          (id !== ETHEREUM.id && reads.some((r) => r.chainId === id && r.holdings !== null))
      ),
    },
  });

  // A balance that couldn't be read says nothing about what left.
  const isRead = (a: { chainId: number; contract: string }) => {
    const key = slot(a.chainId, a.contract);
    return (
      !unreached.includes(a.chainId) &&
      ![...unread].some((u) => u === key || u.startsWith(`${key} `)) &&
      (KNOWN.has(a.contract) || !unread.has(slot(a.chainId, "*")))
    );
  };
  const left = findLeft(wallet.assets.filter(isRead), found, (c) => prices.get(c)?.usd);

  // Everything is "new" on the first sync, which is not worth an alert.
  if (wallet.lastSyncedAt) {
    if (added.length > 0) await notifyNewAssets(wallet.userId, added);
    // Before these arrivals are stored, as it compares with the earlier ones.
    await warnAboutLeft({ ...wallet, isDemo: wallet.user.isDemo }, left, received);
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
    logError("[prices] Refresh failed:", err);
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

/** Record the value of everything, each portfolio and each wallet, at most one point an hour. */
export async function takeSnapshot(userId: string): Promise<void> {
  const totalUsd = await withLock(userId, async (tx) => {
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

    const perWallet = new Map<string, number>();
    for (const { walletId, valueUsd } of assets) {
      if (walletId) perWallet.set(walletId, (perWallet.get(walletId) ?? 0) + (valueUsd ?? 0));
    }
    const recorded = await tx.walletValue.findMany({
      where: { wallet: { userId }, createdAt: { gt: new Date(Date.now() - SNAPSHOT_INTERVAL_MS) } },
      orderBy: { createdAt: "asc" },
      select: { id: true, walletId: true },
    });
    const newest = new Map(recorded.map((v) => [v.walletId, v.id]));
    for (const [walletId, id] of newest) {
      // One that was emptied is worth nothing now.
      const totalUsd = perWallet.get(walletId) ?? 0;
      await tx.walletValue.update({ where: { id }, data: { totalUsd } });
    }
    await tx.walletValue.createMany({
      data: [...perWallet]
        .filter(([walletId]) => !newest.has(walletId))
        .map(([walletId, totalUsd]) => ({ walletId, totalUsd })),
    });
    return assets.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);
  });
  await checkGoal(userId, totalUsd).catch((err) => logError("[goal] Failed:", err));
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
    tokenCount: new Set(assets.map((a) => a.contract).filter((c) => !owedCoin(c))).size,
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
  /** Parts of the total that are staked or lent out. */
  stakedUsd: number;
  lentUsd: number;
  /** What has to be given back, which the total is already without. */
  owedUsd: number;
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
        lentOn: true,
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

  const worth = (isPart: (a: (typeof assets)[number]) => unknown) =>
    assets.filter(isPart).reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);

  return {
    ...addUp(assets),
    // A staked coin that is lent out as well is only counted as lent out.
    stakedUsd: worth((a) => stakedWith(a.contract) && !a.lentOn),
    lentUsd: worth((a) => a.lentOn),
    owedUsd: Math.abs(worth((a) => owedCoin(a.contract))),
    walletCount: wallets.length,
    activeAlerts,
    unreadNotifications,
    lastSyncAt: synced.length > 0 ? new Date(Math.max(...synced)) : null,
    gain: addUpGains(assets, gains.gainOf),
    // Sales are of a coin and not of a portfolio, so they only count for everything together.
    takenUsd: scope.portfolioId ? null : gains.takenUsd,
  };
}
