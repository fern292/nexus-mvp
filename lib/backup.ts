import type { AlertType, Prisma, TradeKind } from "@prisma/client";
import { isAddress } from "viem";
import { rewardsFromNow } from "@/lib/auto-rewards";
import { hasSwaps, swapsFromNow } from "@/lib/auto-swaps";
import { placeOf, readCoinAddress } from "@/lib/coin-wallets";
import {
  MAX_ALERTS,
  parseCurrency,
  parseFeeNetwork,
  parseThreshold,
  parseType,
} from "@/lib/alert-input";
import { isAboutFee, isAboutToken, readWait, type WaitMethod } from "@/lib/alert-text";
import { ApiError, type CurrentUser } from "@/lib/api";
import { CURRENCIES } from "@/lib/currency";
import { type Every, nextTime } from "@/lib/buying-plan";
import { MAX_PLANS, parseEvery, parsePlanUsd } from "@/lib/plans";
import { MAX_LOANS, parseLoan } from "@/lib/loan-watch";
import { MAX_STEPS, parseStep } from "@/lib/sell-steps";
import { refillSampleWallet } from "@/lib/demo-wallet";
import { MAX_MOVES, parseMove } from "@/lib/moves";
import { refreshPrices, takeSnapshot } from "@/lib/portfolio";
import { type Goal } from "@/lib/goal-plan";
import { goalColumns, goalOf, parseGoal } from "@/lib/goal";
import { isCoinKey, SOLANA } from "@/lib/networks";
import { isFollowFrom } from "@/lib/famous";
import { famousOwner } from "@/lib/famous-list";
import { MAX_NOTES, parseNote } from "@/lib/notes";
import { readSpentAs, type SpentAs } from "@/lib/spent";
import { prisma } from "@/lib/prisma";
import { MAX_PURCHASES, parseDay, parsePlace } from "@/lib/purchases";
import { runAfter } from "@/lib/run-after";
import { withLock } from "@/lib/scope";
import { MAX_PORTFOLIOS, MAX_WALLETS, parsePortfolioName } from "@/lib/tracking";
import { MAX_TYPED_TOKENS } from "@/lib/typed-amounts";
import { watchWallets } from "@/lib/wallet-events";
import { isKeeper, type Keeper } from "@/lib/where-kept";

const VERSION = 1;
const keeperOf = (value: unknown): Keeper | null => (isKeeper(value) ? value : null);
const MAX_PICKS = 250;
const MAX_TARGETS = 200;
const MAX_POINTS = 15_000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Everything someone put in, in a file that only they have. Portfolios are named by their place. */
interface Backup {
  app: "nexus";
  version: number;
  madeAt: string;
  isDemo: boolean;
  portfolios: Array<{
    name: string;
    isSynced: boolean;
    /** Who has the keys. Older files don't say. */
    keeper: Keeper | null;
    wallets: string[];
    tokens: Array<{
      contract: string;
      symbol: string;
      name: string;
      decimals: number;
      balance: string;
    }>;
  }>;
  wallets: Array<{
    address: string;
    label: string | null;
    ensName: string | null;
    isPrimary: boolean;
    keeper: Keeper | null;
    /** Whether staking rewards are written down by themselves. */
    addsRewards: boolean;
    /** Whether swaps are. */
    writesSwaps: boolean;
  }>;
  trades: Array<{
    contract: string;
    kind: TradeKind;
    boughtOn: string;
    amount: number;
    paidUsd: number;
    /** As it was typed, when that wasn't in dollars. Older files don't have these two. */
    paid: number | null;
    currency: string | null;
    isReward: boolean;
    /** Older files don't say when coins were paid with or given away. */
    spentAs: SpentAs | null;
    place: string | null;
    portfolio: number | null;
  }>;
  /** Files from before there were moves don't have these. */
  moves: Array<{ contract: string; day: string; amount: number; from: string; to: string }>;
  alerts: Array<{
    type: AlertType;
    contract: string | null;
    name: string | null;
    symbol: string | null;
    threshold: string | null;
    /** Files from before there was a choice don't have it. */
    currency: string | null;
    /** For LONG_TERM, whose taxes it is about. Older files don't say. */
    wait?: WaitMethod;
    isActive: boolean;
    armed: boolean;
  }>;
  picks: Array<{
    contract: string;
    coinId: string | null;
    symbol: string;
    name: string;
    isWatched: boolean;
    isImported: boolean;
  }>;
  targets: Array<{ contract: string; percent: number }>;
  /** Older files don't have it. */
  goal: (Goal & { isReached: boolean }) | null;
  /** Older files don't have them either. */
  plans: Array<{ contract: string; name: string; usd: number; every: Every; startsAt: string }>;
  /** Loans to be warned about. Older files don't have these. */
  loans: Array<{
    contract: string;
    name: string;
    symbol: string;
    coins: number;
    amount: number;
    limit: number;
    warnAt: number;
  }>;
  /** Prices at which they want to sell some. Older files don't have these. */
  sells: Array<{
    contract: string;
    name: string;
    symbol: string;
    price: number;
    amount: number;
    toldAt: string | null;
  }>;
  /** Nor these. */
  notes: Array<{
    contract: string;
    text: string;
    /** Files from before there was one don't have it. */
    sellWhen: string | null;
    remindAt: string | null;
  }>;
  /** Nor whose big moves they hear about. */
  famous: Array<{ id: string; minUsd: number }>;
  /** What it was all worth, once a day. */
  history: Array<{ at: string; totalUsd: string; portfolio: number | null }>;
  /** The same for each wallet. Older files don't have it. */
  walletHistory: Array<{ at: string; totalUsd: string; wallet: string }>;
}

export async function makeBackup({ id: userId, isDemo }: CurrentUser): Promise<Backup> {
  const asc = "asc" as const;
  const oldestFirst = { orderBy: [{ createdAt: asc }, { id: asc }] };
  const where = { userId };
  const [
    user,
    portfolios,
    wallets,
    trades,
    moves,
    alerts,
    picks,
    targets,
    plans,
    sells,
    loans,
    famous,
    notes,
    snapshots,
    values,
  ] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { goalUsd: true, goalBy: true, goalReachedAt: true },
    }),
    prisma.portfolio.findMany({
      where,
      ...oldestFirst,
      include: {
        wallets: { select: { address: true } },
        assets: { orderBy: [{ contract: asc }, { id: asc }] },
      },
    }),
    prisma.wallet.findMany({ where, ...oldestFirst }),
    prisma.purchase.findMany({ where, ...oldestFirst }),
    prisma.move.findMany({ where, ...oldestFirst }),
    prisma.alert.findMany({ where, ...oldestFirst }),
    prisma.marketPick.findMany({ where, ...oldestFirst }),
    prisma.target.findMany({ where }),
    prisma.buyingPlan.findMany({ where, ...oldestFirst }),
    prisma.sellStep.findMany({ where, ...oldestFirst }),
    prisma.watchedLoan.findMany({ where, ...oldestFirst }),
    prisma.famousFollow.findMany({ where, orderBy: { famousId: asc } }),
    prisma.note.findMany({
      where,
      orderBy: { contract: asc },
      select: { contract: true, text: true, sellWhen: true, remindAt: true },
    }),
    prisma.portfolioSnapshot.findMany({
      where,
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, totalUsd: true, portfolioId: true },
    }),
    prisma.walletValue.findMany({
      where: { wallet: where },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, totalUsd: true, wallet: { select: { address: true } } },
    }),
  ]);
  const goal = goalOf(user);
  const places = new Map(portfolios.map((p, i) => [p.id, i]));
  const placeOf = (id: string | null) => (id === null ? null : (places.get(id) ?? null));
  const perDay = new Map(
    snapshots.map((s) => [`${s.portfolioId} ${s.createdAt.toISOString().slice(0, 10)}`, s])
  );
  const valuePerDay = new Map(
    values.map((v) => [`${v.wallet.address} ${v.createdAt.toISOString().slice(0, 10)}`, v])
  );
  return {
    app: "nexus",
    version: VERSION,
    madeAt: new Date().toISOString(),
    isDemo,
    portfolios: portfolios.map(({ name, isSynced, keeper, wallets, assets }) => ({
      name,
      isSynced,
      keeper: keeperOf(keeper),
      wallets: wallets.map((w) => w.address).sort(),
      tokens: assets.map(({ contract, symbol, name, decimals, balance }) => ({
        contract,
        symbol: symbol ?? "",
        name: name ?? "",
        decimals,
        balance,
      })),
    })),
    wallets: wallets.map(
      ({ address, label, ensName, isPrimary, keeper, rewardsUntil, swapsUntil }) => ({
        address,
        label,
        ensName,
        isPrimary,
        keeper: keeperOf(keeper),
        addsRewards: rewardsUntil !== null,
        writesSwaps: swapsUntil !== null,
      })
    ),
    trades: trades.map((t) => ({
      contract: t.contract,
      kind: t.kind,
      boughtOn: t.boughtOn.toISOString().slice(0, 10),
      amount: t.amount,
      paidUsd: t.paidUsd,
      paid: t.paid,
      currency: t.currency,
      isReward: t.isReward,
      spentAs: readSpentAs(t.spentAs, t.kind),
      place: t.place,
      portfolio: placeOf(t.portfolioId),
    })),
    moves: moves.map(({ contract, movedOn, amount, from, to }) => ({
      contract,
      day: movedOn.toISOString().slice(0, 10),
      amount,
      from,
      to,
    })),
    alerts: alerts.map(
      ({ type, contract, name, symbol, threshold, currency, condition, isActive, armed }) => ({
        type,
        contract,
        name,
        symbol,
        threshold: threshold?.toFixed() ?? null,
        currency,
        ...(type === "LONG_TERM" && {
          wait: readWait((condition as { wait?: unknown } | null)?.wait),
        }),
        isActive,
        armed,
      })
    ),
    picks: picks.map(({ contract, coinId, symbol, name, isWatched, isImported }) => ({
      contract,
      coinId,
      symbol,
      name,
      isWatched,
      isImported,
    })),
    targets: targets.map(({ contract, percent }) => ({ contract, percent })),
    goal: goal && { ...goal, isReached: user.goalReachedAt !== null },
    plans: plans.map(({ contract, name, usd, every, startsAt }) => ({
      contract,
      name,
      usd,
      every: parseEvery(every),
      startsAt: startsAt.toISOString(),
    })),
    loans: loans.map(({ contract, name, symbol, coins, amount, limit, warnAt }) => ({
      contract,
      name,
      symbol,
      coins,
      amount,
      limit,
      warnAt,
    })),
    sells: sells.map(({ contract, name, symbol, price, amount, toldAt }) => ({
      contract,
      name,
      symbol,
      price,
      amount,
      toldAt: toldAt?.toISOString() ?? null,
    })),
    notes: notes.map((n) => ({ ...n, remindAt: n.remindAt?.toISOString() ?? null })),
    famous: famous.map(({ famousId, minUsd }) => ({ id: famousId, minUsd })),
    history: [...perDay.values()].slice(-MAX_POINTS).map((s) => ({
      at: s.createdAt.toISOString(),
      totalUsd: s.totalUsd,
      portfolio: placeOf(s.portfolioId),
    })),
    walletHistory: [...valuePerDay.values()].slice(-MAX_POINTS).map((v) => ({
      at: v.createdAt.toISOString(),
      totalUsd: v.totalUsd.toFixed(2),
      wallet: v.wallet.address,
    })),
  };
}

const broken = () =>
  new ApiError(400, "This backup file is damaged, so nothing was changed. Try another one.");

type Fields = Record<string, unknown>;

function list(value: unknown, max: number): Fields[] {
  if (!Array.isArray(value) || value.length > max) throw broken();
  if (value.some((row) => typeof row !== "object" || row === null)) throw broken();
  return value;
}

function text(value: unknown, max: number): string {
  if (typeof value !== "string" || value.length > max) throw broken();
  // Control and direction characters could make a name look like something else.
  return value.replace(/[\p{Cc}\p{Bidi_Control}]/gu, "").trim();
}

const maybe = <T>(value: unknown, read: (value: unknown) => T): T | null =>
  value === null || value === undefined ? null : read(value);

function contractOf(value: unknown): string {
  if (typeof value !== "string" || value.length > 200 || !isCoinKey(value)) throw broken();
  return value;
}

function addressOf(value: unknown): string {
  if (typeof value !== "string") throw broken();
  if (isAddress(value, { strict: false })) return value.toLowerCase();
  const other = readCoinAddress(value);
  if (!other) throw broken();
  return other.address;
}

function unique<T>(rows: T[], key: (row: T) => string): T[] {
  if (new Set(rows.map(key)).size !== rows.length) throw broken();
  return rows;
}

function readPoint({ at, totalUsd }: Record<string, unknown>) {
  const time = new Date(typeof at === "string" ? at : NaN);
  if (!(time.getTime() < Date.now() + DAY_MS)) throw broken();
  // What someone owes can be more than what they have.
  if (typeof totalUsd !== "string" || !/^-?\d{1,18}(\.\d{1,8})?$/.test(totalUsd)) throw broken();
  return { at: time.toISOString(), totalUsd };
}

/** Check a file from someone's computer, which can hold anything, down to every field. */
/** A day that passed since isn't made up for. */
function readRemindAt(value: unknown): string | null {
  const at = new Date(typeof value === "string" ? value : NaN).getTime();
  return at > Date.now() && at < Date.now() + 6 * 366 * DAY_MS ? new Date(at).toISOString() : null;
}

export function readBackup(input: unknown, user: CurrentUser): Backup {
  const file = (input ?? {}) as Fields;
  if (typeof input !== "object" || file.app !== "nexus") {
    throw new ApiError(400, "This isn't a backup from Folioheron");
  }
  if (typeof file.version !== "number" || file.version > VERSION) {
    throw new ApiError(400, "This backup was made by a newer Folioheron");
  }
  if (file.isDemo === true && !user.isDemo) {
    throw new ApiError(400, "This backup is from the demo, so its coins are pretend");
  }

  const wallets = unique(
    list(file.wallets, MAX_WALLETS).map((w) => ({
      address: addressOf(w.address),
      label: maybe(w.label, (v) => text(v, 40)) || null,
      ensName: maybe(w.ensName, (v) => text(v, 255)) || null,
      isPrimary: w.isPrimary === true,
      keeper: keeperOf(w.keeper),
      addsRewards: w.addsRewards === true,
      writesSwaps: w.writesSwaps === true,
    })),
    (w) => w.address
  );
  const known = new Set(wallets.map((w) => w.address));
  const portfolios = unique(
    list(file.portfolios, MAX_PORTFOLIOS).map((p) => {
      if (!Array.isArray(p.wallets)) throw broken();
      const own = [...new Set(p.wallets.map(addressOf))];
      if (own.some((address) => !known.has(address))) throw broken();
      return {
        name: parsePortfolioName(p.name),
        isSynced: p.isSynced === true && own.length > 0,
        keeper: keeperOf(p.keeper),
        wallets: own,
        tokens: unique(
          list(p.tokens, MAX_TYPED_TOKENS).map((t) => {
            const { decimals, balance } = t;
            const isWhole = Number.isInteger(decimals) && Number(decimals) >= 0;
            if (!isWhole || Number(decimals) > 77) throw broken();
            if (typeof balance !== "string" || !/^\d{1,78}$/.test(balance)) throw broken();
            return {
              contract: contractOf(t.contract),
              symbol: text(t.symbol, 60),
              name: text(t.name, 60),
              decimals: Number(decimals),
              balance: BigInt(balance).toString(),
            };
          }),
          (t) => t.contract
        ),
      };
    }),
    (p) => p.name.toLowerCase()
  );
  if (portfolios.length === 0) throw broken();
  const placeOf = (value: unknown) =>
    maybe(value, (v) => {
      if (!Number.isInteger(v) || !portfolios[Number(v)]) throw broken();
      return Number(v);
    });

  return {
    app: "nexus",
    version: VERSION,
    madeAt: String(file.madeAt ?? "").slice(0, 30),
    isDemo: file.isDemo === true,
    wallets,
    portfolios,
    trades: list(file.trades, MAX_PURCHASES).map((t) => {
      const { kind, amount, paidUsd } = t;
      if (kind !== "BUY" && kind !== "SELL") throw broken();
      if (typeof amount !== "number" || !(amount > 0 && amount < 1e15)) throw broken();
      if (typeof paidUsd !== "number" || !(paidUsd >= 0 && paidUsd < 1e12)) throw broken();
      const currency = maybe(t.currency, (v) => CURRENCIES.find((code) => code === v) ?? null);
      const paid = typeof t.paid === "number" && t.paid >= 0 ? t.paid : null;
      const isTyped = currency !== null && paid !== null;
      return {
        contract: contractOf(t.contract),
        kind,
        boughtOn: parseDay(t.boughtOn).toISOString().slice(0, 10),
        amount,
        paidUsd,
        paid: isTyped ? paid : null,
        currency: isTyped ? currency : null,
        isReward: kind === "BUY" && t.isReward === true,
        spentAs: readSpentAs(t.spentAs, kind),
        place: parsePlace(t.place) ?? null,
        portfolio: placeOf(t.portfolio),
      };
    }),
    moves: list(file.moves ?? [], MAX_MOVES).map((m) => {
      const { movedOn, ...move } = parseMove(m);
      return { contract: contractOf(m.contract), day: movedOn.toISOString().slice(0, 10), ...move };
    }),
    alerts: list(file.alerts, MAX_ALERTS).map((a) => {
      const type = parseType(a.type);
      return {
        type,
        ...(isAboutFee(type)
          ? parseFeeNetwork(a.contract)
          : {
              contract: !isAboutToken(type) ? null : contractOf(a.contract),
              name: maybe(a.name, (v) => text(v, 60)),
              symbol: maybe(a.symbol, (v) => text(v, 60)),
            }),
        threshold: parseThreshold(a.threshold, type),
        currency: parseCurrency(a.currency, type),
        ...(type === "LONG_TERM" && { wait: readWait(a.wait) }),
        isActive: a.isActive === true,
        armed: a.armed === true,
      };
    }),
    picks: unique(
      list(file.picks, MAX_PICKS).map((p) => ({
        contract: contractOf(p.contract),
        coinId: maybe(p.coinId, (v) => {
          if (typeof v !== "string" || !/^[\w.-]{1,150}$/.test(v)) throw broken();
          return v;
        }),
        symbol: text(p.symbol, 60),
        name: text(p.name, 60),
        isWatched: p.isWatched === true,
        isImported: p.isImported === true,
      })),
      (p) => p.contract
    ),
    targets: unique(
      list(file.targets, MAX_TARGETS).map((t) => {
        const { percent } = t;
        if (typeof percent !== "number" || !(percent >= 0 && percent <= 100)) throw broken();
        return { contract: contractOf(t.contract), percent };
      }),
      (t) => t.contract
    ),
    goal: maybe(file.goal, (v) => {
      if (typeof v !== "object") throw broken();
      const { isReached, ...goal } = v as Fields;
      return { ...parseGoal(goal), isReached: isReached === true };
    }),
    plans: list(file.plans ?? [], MAX_PLANS).map((p) => {
      const startsAt = new Date(typeof p.startsAt === "string" ? p.startsAt : NaN);
      // Counting on from long ago would take forever.
      if (!(Math.abs(startsAt.getTime() - Date.now()) < 50 * 366 * DAY_MS)) throw broken();
      return {
        contract: contractOf(p.contract),
        name: text(p.name, 60),
        usd: parsePlanUsd(p.usd),
        every: parseEvery(p.every),
        startsAt: startsAt.toISOString(),
      };
    }),
    loans: list(file.loans ?? [], MAX_LOANS).map((l) => ({
      contract: contractOf(l.contract),
      name: text(l.name, 60),
      symbol: text(l.symbol, 30),
      ...parseLoan(l),
    })),
    sells: list(file.sells ?? [], MAX_STEPS).map((s) => ({
      contract: contractOf(s.contract),
      name: text(s.name, 60),
      symbol: text(s.symbol, 30),
      ...parseStep(s),
      toldAt: maybe(s.toldAt, (value) => {
        const at = new Date(typeof value === "string" ? value : NaN);
        if (!(at.getTime() > 0 && at.getTime() < Date.now() + DAY_MS)) throw broken();
        return at.toISOString();
      }),
    })),
    famous: unique(
      // One that isn't on the list any more is left out.
      list(file.famous ?? [], 200).flatMap(({ id, minUsd }) => {
        if (typeof id !== "string" || !isFollowFrom(minUsd)) throw broken();
        return famousOwner(id) ? [{ id, minUsd }] : [];
      }),
      (f) => f.id
    ),
    notes: unique(
      list(file.notes ?? [], MAX_NOTES).map((n) => ({
        contract: contractOf(n.contract),
        text: parseNote(n.text),
        sellWhen: maybe(n.sellWhen, parseNote) || null,
        remindAt: readRemindAt(n.remindAt),
      })),
      (n) => n.contract
    ),
    history: list(file.history, MAX_POINTS).map((h) => ({
      ...readPoint(h),
      portfolio: placeOf(h.portfolio),
    })),
    walletHistory: list(file.walletHistory ?? [], MAX_POINTS).map((h) => {
      const wallet = addressOf(h.wallet);
      if (!known.has(wallet)) throw broken();
      return { ...readPoint(h), wallet };
    }),
  };
}

/** What is in a backup, for someone who is about to use it. */
export const summarize = (backup: Backup) => ({
  madeAt: backup.madeAt,
  portfolios: backup.portfolios.map((p) => p.name),
  wallets: backup.wallets.length,
  trades: backup.trades.length,
  alerts: backup.alerts.length,
});
export type BackupSummary = ReturnType<typeof summarize>;

/** Put a backup in place of what someone has now. All of it, or nothing when something fails. */
export async function restoreBackup(user: CurrentUser, backup: Backup): Promise<void> {
  const userId = user.id;
  const ownAddress = user.address;
  // Every demo has a wallet of its own, so the one of an earlier demo becomes this one's.
  const addressNow = (address: string) => {
    const isOwn = backup.wallets.some((w) => w.address === address && w.isPrimary);
    return backup.isDemo && isOwn && ownAddress ? ownAddress : address;
  };
  const wallets = await withLock(userId, async (tx) => {
    const where = { userId };
    await tx.purchase.deleteMany({ where });
    await tx.move.deleteMany({ where });
    await tx.alert.deleteMany({ where });
    await tx.marketPick.deleteMany({ where });
    await tx.target.deleteMany({ where });
    await tx.buyingPlan.deleteMany({ where });
    await tx.sellStep.deleteMany({ where });
    await tx.watchedLoan.deleteMany({ where });
    await tx.note.deleteMany({ where });
    await tx.famousFollow.deleteMany({ where });
    await tx.portfolioSnapshot.deleteMany({ where });
    await tx.wallet.deleteMany({ where });
    // Also those for all portfolios, as what they show is about to be something else.
    await tx.portfolioShare.deleteMany({ where });
    await tx.portfolio.deleteMany({ where });
    const { goal } = backup;
    await tx.user.update({
      where: { id: userId },
      data: goalColumns(goal, goal?.isReached === true),
    });

    // A moment apart, because lists are in the order things were made.
    const start = Date.now() - 60_000;
    const inOrder = (i: number) => new Date(start + i);
    const made: Array<{ id: string; address: string }> = [];
    for (const [
      i,
      { address, label, ensName, keeper, addsRewards, writesSwaps },
    ] of backup.wallets.entries()) {
      const now = addressNow(address);
      made.push(
        await tx.wallet.create({
          data: {
            userId,
            address: now,
            label,
            ensName,
            isPrimary: now === ownAddress,
            keeper,
            createdAt: inOrder(i),
            rewardsUntil: addsRewards && placeOf(now) === SOLANA ? rewardsFromNow() : null,
            swapsUntil: writesSwaps && hasSwaps(now) ? swapsFromNow() : null,
          },
          select: { id: true, address: true },
        })
      );
    }
    const walletIds = new Map(made.map((w) => [w.address, w.id]));
    const portfolioIds: string[] = [];
    for (const [i, { name, isSynced, keeper, wallets, tokens }] of backup.portfolios.entries()) {
      const connect = wallets.map((address) => ({ id: walletIds.get(addressNow(address))! }));
      const { id } = await tx.portfolio.create({
        data: {
          userId,
          name,
          isSynced,
          keeper,
          createdAt: inOrder(i),
          wallets: { connect },
          assets: { create: tokens },
        },
        select: { id: true },
      });
      portfolioIds.push(id);
    }
    const idOf = (place: number | null) => (place === null ? null : portfolioIds[place]);
    await tx.purchase.createMany({
      data: backup.trades.map(({ portfolio, boughtOn, ...trade }, i) => ({
        ...trade,
        userId,
        boughtOn: new Date(`${boughtOn}T00:00:00Z`),
        portfolioId: idOf(portfolio),
        createdAt: inOrder(i),
      })),
    });
    await tx.move.createMany({
      data: backup.moves.map(({ day, ...move }, i) => ({
        ...move,
        userId,
        movedOn: new Date(`${day}T00:00:00Z`),
        createdAt: inOrder(i),
      })),
    });
    await tx.alert.createMany({
      data: backup.alerts.map(({ wait, ...alert }, i) => ({
        ...alert,
        ...(wait && { condition: { wait } }),
        userId,
        createdAt: inOrder(i),
      })),
    });
    await tx.marketPick.createMany({
      data: backup.picks.map((pick, i) => ({ ...pick, userId, createdAt: inOrder(i) })),
    });
    await tx.target.createMany({ data: backup.targets.map((t) => ({ ...t, userId })) });
    await tx.buyingPlan.createMany({
      data: backup.plans.map((p, i) => ({
        ...p,
        userId,
        // What was missed in the meantime isn't made up for.
        nextAt: nextTime(new Date(p.startsAt), p.every, new Date()),
        createdAt: inOrder(i),
      })),
    });
    await tx.watchedLoan.createMany({
      data: backup.loans.map((l, i) => ({ ...l, userId, createdAt: inOrder(i) })),
    });
    await tx.sellStep.createMany({
      data: backup.sells.map((s, i) => ({ ...s, userId, createdAt: inOrder(i) })),
    });
    await tx.note.createMany({ data: backup.notes.map((n) => ({ ...n, userId })) });
    await tx.famousFollow.createMany({
      data: backup.famous.map(({ id: famousId, minUsd }) => ({ userId, famousId, minUsd })),
    });
    await tx.portfolioSnapshot.createMany({
      data: backup.history.map(({ at, totalUsd, portfolio }) => ({
        userId,
        totalUsd,
        portfolioId: idOf(portfolio),
        createdAt: new Date(at),
        data: {} as Prisma.InputJsonValue,
      })),
    });
    await tx.walletValue.createMany({
      data: backup.walletHistory.map(({ at, totalUsd, wallet }) => ({
        walletId: walletIds.get(addressNow(wallet))!,
        totalUsd: Number(totalUsd),
        createdAt: new Date(at),
      })),
    });
    return made;
  });
  if (user.isDemo) {
    for (const { id, address } of wallets) await refillSampleWallet(id, address, ownAddress);
  } else runAfter(watchWallets);
  await refreshPrices(userId);
  await takeSnapshot(userId);
}
