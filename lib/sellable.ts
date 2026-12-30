import { ApiError } from "@/lib/api";
import { nameCoins, type NamedCoin } from "@/lib/coin-names";
import { toAmount } from "@/lib/format";
import { groupMoves } from "@/lib/moves";
import { owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { NO_GAINS, addSplits, type GainSplit, splitThisYear } from "@/lib/lot-rules";
import { groupPurchases, inCurrency, readRates } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";
import { type LotMethod, matchSales, METHOD_CURRENCY } from "@/lib/tax-report";
import {
  gainThisYear,
  PARTS,
  type PoolMethod,
  sellPooled,
  type Sellable,
  toSellable,
} from "@/lib/what-if";

/** How much someone has of each coin with a price, the most valuable first. */
async function listHeld(userId: string) {
  const [assets, purchases] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      select: { contract: true, balance: true, decimals: true, priceUsd: true },
      orderBy: { priceUpdatedAt: { sort: "asc", nulls: "first" } },
    }),
    groupPurchases(userId),
  ]);
  const coins = new Map<string, { held: number; price: number | null }>();
  for (const { contract, balance, decimals, priceUsd } of assets) {
    if (owedCoin(contract)) continue;
    const known = coins.get(contract);
    const held = (known?.held ?? 0) + toAmount(balance, decimals);
    // The newest price, which comes last. What was added a moment ago may not have one yet.
    coins.set(contract, { held, price: priceUsd || (known?.price ?? null) });
  }
  const priced = [...coins].flatMap(([contract, { held, price }]) =>
    price === null ? [] : [[contract, { held, price }] as const]
  );
  const names = await nameCoins(
    userId,
    priced.map(([contract]) => contract)
  );
  const held = priced
    .map(([contract, { held, price }]) => ({
      coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
      held,
      price,
    }))
    .sort((a, b) => b.held * b.price - a.held * a.price);
  return { held, purchases };
}

/** Everything someone could sell, the most valuable first. A coin nobody prices is left out. */
export async function listSellable(userId: string): Promise<Sellable<NamedCoin>[]> {
  const [{ held, purchases }, moves] = await Promise.all([listHeld(userId), groupMoves(userId)]);
  return held.map(({ coin, held, price }) =>
    toSellable(coin, held, price, purchases.get(coin.contract) ?? [], moves.get(coin.contract))
  );
}

/** Those rates, and what a dollar is worth in that money now. */
async function readRateNow(currency: string, today: string) {
  const rates = await readRates(currency);
  const rate = rates?.on(today);
  if (!rate)
    throw new ApiError(503, "There are no exchange rates just now. Try again in a minute.");
  return { rates, rate };
}

/**
 * Everything someone could sell, for Germany or Australia, in the money of that country: purchases
 * at the rate of their day, and today's price at the last rate there is. With it comes what the
 * sales of this tax year made so far, also of coins that are all gone by now.
 */
export async function listLots(userId: string, method: LotMethod) {
  const currency = METHOD_CURRENCY[method];
  const today = new Date().toISOString().slice(0, 10);
  const [{ held, purchases }, moves, { rates, rate }] = await Promise.all([
    listHeld(userId),
    groupMoves(userId),
    readRateNow(currency, today),
  ]);
  const trades = new Map(
    [...purchases].map(([contract, own]) => [contract, inCurrency(own, rates)] as const)
  );
  return {
    currency,
    soFar: [...trades].reduce<GainSplit>(
      (sum, [contract, own]) =>
        addSplits(
          sum,
          splitThisYear(matchSales(null, own, moves.get(contract), method), today, method)
        ),
      NO_GAINS
    ),
    coins: held.map(({ coin, held, price }) =>
      toSellable(
        coin,
        held,
        price * rate,
        trades.get(coin.contract) ?? [],
        moves.get(coin.contract),
        method
      )
    ),
  };
}

const NEAR_DAYS = 30;

/**
 * What selling a quarter, half, three quarters or all of each coin would do in the United Kingdom
 * or Canada, in the money of that country: purchases at the rate of their day, and today's price
 * at the last rate there is.
 */
export async function listPooled(userId: string, method: PoolMethod) {
  const currency = METHOD_CURRENCY[method];
  const today = new Date().toISOString().slice(0, 10);
  const near = new Date(Date.now() - NEAR_DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [{ held, purchases }, { rates, rate }] = await Promise.all([
    listHeld(userId),
    readRateNow(currency, today),
  ]);
  const trades = new Map(
    [...purchases].map(([contract, own]) => [contract, inCurrency(own, rates)] as const)
  );
  return {
    currency,
    /** Also from coins that are all gone by now. */
    yearGain: [...trades.values()].reduce((sum, t) => sum + gainThisYear(t, today, method), 0),
    coins: held.map(({ coin, held, price }) => {
      const own = trades.get(coin.contract) ?? [];
      const inOwnMoney = { held, price: price * rate };
      return {
        coin,
        outcomes: PARTS.map((part) => sellPooled(own, inOwnMoney, part / 100, today, method)),
        /** Bought so short ago that Canada looks at a loss in another way. */
        isRecent: own.some(
          (t) => t.kind === "BUY" && !t.isReward && t.paidUsd > 0 && t.boughtOn >= near
        ),
      };
    }),
  };
}
