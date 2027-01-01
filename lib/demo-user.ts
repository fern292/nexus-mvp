import { Prisma } from "@prisma/client";
import type { Holding } from "@/lib/chain";
import {
  DEMO_LONG_TERM,
  DEMO_FACTORS,
  DEMO_REWARDS,
  DEMO_SALES,
  DEMO_SAVINGS,
  DEMO_TYPED_PURCHASES,
  DEMO_WALLET,
  DEMO_WALLET_PURCHASES,
  demoToken,
  fallbackPrices,
} from "@/lib/demo";
import { DEMO_MS } from "@/lib/demo-week";
import { formatUsd, toAmount } from "@/lib/format";
import { goalColumns } from "@/lib/goal";
import { alertKey, goalKey, tradeKey, type Samples } from "@/lib/keep-demo";
import { getPrices, getPricesOn, type PriceMap } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function deleteExpiredDemoUsers(): Promise<number> {
  const { count } = await prisma.user.deleteMany({
    where: {
      isDemo: true,
      OR: [
        { createdAt: { lt: new Date(Date.now() - DEMO_MS) } },
        // From before January 2027, when a demo was there for a day.
        { samples: { equals: Prisma.AnyNull }, createdAt: { lt: new Date(Date.now() - DAY_MS) } },
      ],
    },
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
    logError("[demo] Prices failed:", err);
    return { prices, pricedAt: null };
  }
}

/** What coins cost on the days the demo bought and sold, or a guess when nobody knows. */
async function pastPrices(prices: PriceMap, now: Date) {
  const contracts = [...fallbackPrices().keys()];
  const known = new Map<string, number>();
  await Promise.all(
    Object.keys(DEMO_FACTORS).map(async (daysAgo) => {
      const day = dayBefore(now, Number(daysAgo));
      const found = await getPricesOn(contracts, day).catch(() => new Map<string, number>());
      for (const [contract, usd] of found) known.set(`${daysAgo}|${contract}`, usd);
    })
  );
  return (contract: string, daysAgo: number) =>
    known.get(`${daysAgo}|${contract}`) ??
    (prices.get(contract) ?? fallbackPrices().get(contract)!).usd * DEMO_FACTORS[daysAgo];
}

function dayBefore(now: Date, days: number) {
  const day = new Date(now.getTime() - days * DAY_MS);
  day.setUTCHours(0, 0, 0, 0);
  return day;
}

/**
 * Made-up purchases of everything the demo has, at what coins really cost on those days, with a
 * sale that made money and one that lost some. What is left adds up to what is there.
 */
async function samplePurchases(prices: PriceMap, now: Date, typedId: string) {
  const priceOn = await pastPrices(prices, now);
  const coins = [
    { times: DEMO_WALLET_PURCHASES, holdings: [...DEMO_WALLET.holdings, ...DEMO_SAVINGS.holdings] },
    { times: DEMO_TYPED_PURCHASES, holdings: DEMO_LONG_TERM, portfolioId: typedId },
  ].flatMap(({ times, holdings, portfolioId = null }) =>
    Object.entries(times).map(([symbol, bought]) => {
      const { contract } = demoToken(symbol);
      const held = holdings
        .filter((h) => h.contract === contract)
        .reduce((sum, h) => sum + toAmount(h.balance, h.decimals), 0);
      return { symbol, contract, portfolioId, bought, held };
    })
  );
  type Coin = (typeof coins)[number];

  /** How a sale did against what the coins had cost by then. */
  const outcome = ({ contract, bought }: Coin, { daysAgo, part }: (typeof DEMO_SALES)[number]) => {
    const before = bought.filter(([days]) => days > daysAgo);
    const parts = before.map(([, p], i) => p + (i === 0 ? part : 0));
    const cost = before.reduce((sum, [days], i) => sum + parts[i] * priceOn(contract, days), 0);
    return priceOn(contract, daysAgo) / (cost / parts.reduce((a, b) => a + b, 0)) - 1;
  };
  const sales = DEMO_SALES.map((sale) => {
    const options = coins
      .filter((c) => sale.symbols.includes(c.symbol))
      .map((coin) => ({ coin, result: outcome(coin, sale) * (sale.isGain ? 1 : -1) }))
      .sort((a, b) => sale.symbols.indexOf(a.coin.symbol) - sale.symbols.indexOf(b.coin.symbol));
    const best = options.reduce((a, b) => (b.result > a.result ? b : a));
    return { ...sale, coin: (options.find((o) => o.result > 0.01) ?? best).coin };
  });

  const round = (value: number, digits: number) => Number(value.toFixed(digits));
  return coins.flatMap((coin) => {
    const { contract, portfolioId, bought, held } = coin;
    const trade = (kind: "BUY" | "SELL", daysAgo: number, amount: number, isReward = false) => ({
      kind,
      isReward,
      contract,
      portfolioId,
      boughtOn: dayBefore(now, daysAgo),
      amount,
      paidUsd: round(amount * priceOn(contract, daysAgo), 2),
    });
    const sold = sales
      .filter((s) => s.coin === coin)
      .map((s) => trade("SELL", s.daysAgo, round(held * s.part, 6)));
    const rewards = (portfolioId && DEMO_REWARDS[coin.symbol]) || [];
    let rest = rewards.reduce((left, [, amount]) => left - amount, held);
    const purchases = bought.map(([daysAgo, part], i) => {
      // The last one is what is left, so that rounding can't make a difference.
      const amount = i === bought.length - 1 ? round(rest, 6) : round(held * part, 6);
      rest -= amount;
      // What was sold later came in with the first one.
      const extra = i === 0 ? sold.reduce((sum, s) => sum + s.amount, 0) : 0;
      return trade("BUY", daysAgo, round(amount + extra, 6));
    });
    return [
      ...purchases,
      ...rewards.map(([days, amount]) => trade("BUY", days, amount, true)),
      ...sold,
    ];
  });
}

/**
 * Give a visitor an account of their own for a week, filled with sample portfolios, alerts and history.
 * Everyone gets a separate one, so visitors can't see or undo each other's changes.
 */
export async function createDemoUser(address: string): Promise<{ id: string }> {
  await deleteExpiredDemoUsers();

  const now = new Date();
  const { prices, pricedAt } = await currentPrices(now);
  const samples = (holdings: Holding[], seed: number) =>
    sampleAssets(holdings, prices, pricedAt, now, seed);
  const user = await prisma.user.create({
    data: {
      isDemo: true,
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
  const purchases = await samplePurchases(prices, now, typed.id);
  await prisma.purchase.createMany({
    data: purchases.map((purchase) => ({ userId: user.id, ...purchase })),
  });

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
      createdAt: firedAt,
    },
  });
  const alerts: Prisma.AlertCreateManyInput[] = [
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
    // And when some leave.
    { userId: user.id, type: "COINS_LEFT" },
  ];
  await prisma.alert.createMany({ data: alerts });

  const worth = (list: Array<{ valueUsd: number | null }>) =>
    list.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);
  const history = (total: number, seed: number) =>
    // A point a day for three months, then one an hour since yesterday.
    [
      ...Array.from({ length: 89 }, (_, i) => 90 - i),
      ...Array.from({ length: 24 }, (_, i) => (24 - i) / 24),
    ].map((daysAgo) => {
      const day = 30 - daysAgo;
      const wave = 0.05 * Math.sin(day / 3.2 + seed) + 0.018 * Math.sin(day * 1.7);
      return {
        // Fades into what the account is worth now.
        value: total * (1 - (0.005 * daysAgo - wave) * Math.min(1, daysAgo / 6)),
        createdAt: new Date(now.getTime() - daysAgo * DAY_MS),
      };
    });
  const each = user.wallets.map((w, i) => ({ id: w.id, points: history(worth(w.assets), i / 2) }));
  const sum = (lists: Array<typeof longTerm>) =>
    lists[0].map((point, i) => ({
      ...point,
      value: lists.reduce((total, list) => total + list[i].value, 0),
    }));
  const longTerm = history(worth(typed.assets), 2);
  const wallets = sum(each.map((w) => w.points));
  // A third more than there is, by the end of next year.
  const goal = goalColumns(
    {
      usd: roundish(
        (worth(typed.assets) + each.reduce((s, w) => s + w.points.at(-1)!.value, 0)) * 1.33
      ),
      by: `${now.getUTCFullYear() + 1}-12-31`,
    },
    false
  );
  const started: Samples = {
    portfolios: [synced.name, typed.name],
    coins: DEMO_LONG_TERM.map((h) => [h.contract, toAmount(h.balance, h.decimals)]),
    trades: purchases.map(tradeKey),
    alerts: [fired, ...alerts].map(alertKey),
    goal: goalKey(goal.goalUsd, goal.goalBy),
  };
  await prisma.user.update({
    where: { id: user.id },
    data: { ...goal, samples: { ...started } },
  });
  const snapshots = [
    { portfolioId: null, points: sum([wallets, longTerm]) },
    { portfolioId: synced.id, points: wallets },
    { portfolioId: typed.id, points: longTerm },
  ];
  await prisma.portfolioSnapshot.createMany({
    data: snapshots.flatMap(({ portfolioId, points }) =>
      points.map(({ value, createdAt }) => ({
        userId: user.id,
        portfolioId,
        createdAt,
        totalUsd: value.toFixed(2),
        data: {},
      }))
    ),
  });
  await prisma.walletValue.createMany({
    data: each.flatMap(({ id, points }) =>
      points.map(({ value, createdAt }) => ({ walletId: id, totalUsd: value, createdAt }))
    ),
  });

  return { id: user.id };
}
