import { getPricesOnDays } from "@/lib/prices";
import { type CoinTrades, type Swap } from "@/lib/swaps";
import { type FrenchBook, frenchSaleDays, matchFrance } from "@/lib/france";
import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { toAmount } from "@/lib/format";
import { FIRST_DAY } from "@/lib/had-bought";
import { refreshPrices, takeSnapshot } from "@/lib/portfolio";
import { applyTrades, findTypedPortfolio } from "@/lib/typed-amounts";
import { nameCoins, type NamedCoin } from "@/lib/coin-names";
import { CURRENCIES, DOLLARS } from "@/lib/currency";
import { type DailyRates, getDailyRates } from "@/lib/daily-rates";
import { type BuyBack, findBuyBacks } from "@/lib/buy-back";
import { groupMoves } from "@/lib/moves";
import { measurePosition, type Purchase } from "@/lib/position";
import { prisma } from "@/lib/prisma";
import {
  listRewards,
  matchAverage,
  type CoinBook,
  matchPortugal,
  matchSales,
  type SoldLot,
  matchUk,
  reportYear,
  type TaxMethod,
  type TaxReport,
  taxYearOf,
} from "@/lib/tax-report";
import { assetsIn, withLock } from "@/lib/scope";
import { readSpentAs } from "@/lib/spent";
import { readNumber } from "@/lib/typed-number";

export const MAX_PURCHASES = 6000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A day written as 2026-03-14, as midnight UTC. */
export function parseDay(value: unknown): Date {
  const text = typeof value === "string" ? value.trim() : "";
  const day = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00Z` : NaN);
  // The second check is for days like February 30, which would become March 2.
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== text) {
    throw new ApiError(400, "Choose the day it was");
  }
  // It can already be tomorrow where the visitor is.
  if (day.getTime() > Date.now() + DAY_MS / 1.7) {
    throw new ApiError(400, "That day is still to come");
  }
  if (text < FIRST_DAY) throw new ApiError(400, "There were no coins to buy that long ago");
  return day;
}

const MAX_PLACE = 60;

/** The name of a wallet or exchange. Undefined when nothing was said, null when it is empty. */
export function parsePlace(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  const text = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (text.length > MAX_PLACE) {
    throw new ApiError(400, `Use up to ${MAX_PLACE} characters for the wallet or exchange`);
  }
  return text || null;
}

export function parseAmount(value: unknown): number {
  const amount = readNumber(value);
  if (!(amount > 0 && amount < 1e15)) throw new ApiError(400, "Enter an amount, like 1.5");
  return amount;
}

const MAX_USD = 1e12;

/** The rate of a day, for something typed in another currency than dollars. */
async function rateOn(currency: string, day: Date): Promise<number> {
  const rates = await getDailyRates(currency);
  if (!rates) {
    throw new ApiError(
      503,
      "There are no exchange rates just now. Try again in a minute, or enter it in US dollars."
    );
  }
  const rate = rates.on(day.toISOString().slice(0, 10));
  if (rate === null) {
    throw new ApiError(400, "There is no exchange rate for that day. Enter it in US dollars.");
  }
  return rate;
}

/**
 * A purchase or sale as someone typed it: { boughtOn, amount, paid, currency?, kind?, spentAs?, place? }.
 * Everything is counted in dollars, so another currency is turned into them at the rate of its day.
 * A paidUsd does for paid, and is always in dollars.
 */
export async function readPurchase(body: Record<string, unknown>) {
  const kind: Purchase["kind"] = body.kind === "SELL" ? "SELL" : "BUY";
  const amount = parseAmount(body.amount);
  const code = body.paid === undefined ? DOLLARS.code : (body.currency ?? DOLLARS.code);
  // Taking it for dollars would write down a wrong amount.
  const currency = CURRENCIES.find((c) => c === code);
  if (!currency) throw new ApiError(400, "Choose a currency from the list");
  const paid = readNumber(body.paid ?? body.paidUsd);
  if (!(paid >= 0)) {
    throw new ApiError(
      400,
      kind === "SELL"
        ? "Enter what you got for it, like 250"
        : "Enter what you paid, like 250. Write 0 if it was free."
    );
  }
  const isReward = kind === "BUY" && body.isReward === true;
  const place = parsePlace(body.place);
  const boughtOn = parseDay(body.boughtOn);
  const isOther = currency !== DOLLARS.code;
  const paidUsd = isOther ? paid / (await rateOn(currency, boughtOn)) : paid;
  if (paidUsd >= MAX_USD) throw new ApiError(400, "That is too much. Check what you typed.");
  const typed = { paid: isOther ? paid : null, currency: isOther ? currency : null };
  const spentAs = readSpentAs(body.spentAs, kind);
  return { kind, boughtOn, amount, paidUsd, ...typed, isReward, spentAs, place };
}

export type Row = {
  id: string;
  kind: Purchase["kind"];
  boughtOn: Date;
  amount: number;
  paidUsd: number;
  paid: number | null;
  currency: string | null;
  isReward: boolean;
  spentAs: string | null;
  place: string | null;
  portfolioId: string | null;
};
export const toPurchase = ({
  id,
  kind,
  boughtOn,
  amount,
  paidUsd,
  paid,
  currency,
  isReward,
  spentAs,
  place,
  portfolioId,
}: Row): Purchase => ({
  id,
  kind,
  boughtOn: boughtOn.toISOString().slice(0, 10),
  amount,
  paidUsd,
  paid,
  currency,
  isReward,
  spentAs: readSpentAs(spentAs, kind),
  place,
  portfolioId,
});
export const LATEST_FIRST = [{ boughtOn: "desc" }, { createdAt: "desc" }] as const;

/** Someone's purchases and sales of one coin, the latest first. */
export async function listPurchases(userId: string, contract: string): Promise<Purchase[]> {
  const rows = await prisma.purchase.findMany({
    where: { userId, contract },
    orderBy: [...LATEST_FIRST],
  });
  return rows.map(toPurchase);
}

/**
 * All of someone's purchases and sales by coin, the latest first. One that counts in a portfolio
 * kept by hand happened there, unless something else was written with it.
 */
export async function groupPurchases(userId: string): Promise<Map<string, Purchase[]>> {
  const rows = await prisma.purchase.findMany({
    where: { userId },
    orderBy: [...LATEST_FIRST],
    include: { portfolio: { select: { name: true } } },
  });
  const byContract = new Map<string, Purchase[]>();
  for (const row of rows) {
    const own = byContract.get(row.contract);
    const purchase = { ...toPurchase(row), place: row.place ?? row.portfolio?.name ?? null };
    if (own) own.push(purchase);
    else byContract.set(row.contract, [purchase]);
  }
  return byContract;
}

/** The portfolio kept by hand that a trade should count in. Null leaves every amount as it is. */
export async function readTarget(tx: Prisma.TransactionClient, userId: string, id: unknown) {
  if (id === undefined || id === null || id === "") return null;
  return (await findTypedPortfolio(tx, userId, String(id))).id;
}

/** After amounts changed, what everything is worth did too. */
async function settle(userId: string) {
  await refreshPrices(userId);
  await takeSnapshot(userId);
}

export async function addPurchase(
  userId: string,
  contract: string,
  body: Record<string, unknown>
): Promise<{ id: string }> {
  const purchase = await readPurchase(body);
  const row = await withLock(userId, async (tx) => {
    if ((await tx.purchase.count({ where: { userId } })) >= MAX_PURCHASES) {
      throw new ApiError(400, `You can keep up to ${MAX_PURCHASES} purchases and sales`);
    }
    const portfolioId = await readTarget(tx, userId, body.portfolioId);
    await applyTrades(tx, userId, { added: [{ contract, portfolioId, ...purchase }] });
    return tx.purchase.create({
      data: { userId, contract, portfolioId, ...purchase },
      select: { id: true, portfolioId: true },
    });
  });
  if (row.portfolioId) await settle(userId);
  return { id: row.id };
}

export async function changePurchase(userId: string, id: string, body: Record<string, unknown>) {
  const purchase = await readPurchase(body);
  const isCounted = await withLock(userId, async (tx) => {
    const old = await tx.purchase.findFirst({ where: { id, userId } });
    if (!old) throw new ApiError(404, "Purchase not found");
    await applyTrades(tx, userId, { removed: [old], added: [{ ...old, ...purchase }] });
    await tx.purchase.update({ where: { id }, data: purchase });
    return old.portfolioId !== null;
  });
  if (isCounted) await settle(userId);
}

export async function removePurchase(userId: string, id: string) {
  const isCounted = await withLock(userId, async (tx) => {
    const old = await tx.purchase.findFirst({ where: { id, userId } });
    if (!old) throw new ApiError(404, "Purchase not found");
    // Without a sale the amount was lowered by hand, and that shouldn't be in the way.
    const { contract, portfolioId } = old;
    const sales = portfolioId
      ? await tx.purchase.count({ where: { userId, contract, portfolioId, kind: "SELL" } })
      : 0;
    await applyTrades(tx, userId, { removed: [old], strict: sales > 0 });
    await tx.purchase.delete({ where: { id } });
    return portfolioId !== null;
  });
  if (isCounted) await settle(userId);
}

/** Take back several at once. Ones that aren't there, or aren't theirs, are passed over. */
export async function removePurchases(userId: string, ids: string[]): Promise<number> {
  const where = { userId, id: { in: ids.slice(0, MAX_PURCHASES) } };
  const old = await withLock(userId, async (tx) => {
    const rows = await tx.purchase.findMany({ where });
    await applyTrades(tx, userId, { removed: rows, strict: false });
    await tx.purchase.deleteMany({ where });
    return rows;
  });
  if (old.some((row) => row.portfolioId)) await settle(userId);
  return old.length;
}

/**
 * Purchases and sales can leave more coins than there are. This says that they are right, by
 * putting the rest in a portfolio kept by hand.
 */
export async function countMissing(userId: string, contract: string, target: unknown) {
  await withLock(userId, async (tx) => {
    const portfolioId = await readTarget(tx, userId, target);
    if (!portfolioId) throw new ApiError(400, "Choose a portfolio");
    const [rows, assets] = await Promise.all([
      tx.purchase.findMany({ where: { userId, contract } }),
      tx.asset.findMany({
        where: { AND: [assetsIn({ userId }), { contract }], balance: { not: "0" } },
      }),
    ]);
    const held = assets.reduce((sum, a) => sum + toAmount(a.balance, a.decimals), 0);
    const missing = measurePosition(rows.map(toPurchase), held, null)?.missing ?? 0;
    if (missing <= 0) throw new ApiError(409, "These already match");
    await applyTrades(tx, userId, {
      added: [{ contract, portfolioId, kind: "BUY", amount: missing }],
    });
    // With all of the coin in this one place, every trade is about it from now on.
    if (assets.every((a) => a.portfolioId === portfolioId)) {
      await tx.purchase.updateMany({
        where: { userId, contract, portfolioId: null },
        data: { portfolioId },
      });
    }
  });
  await settle(userId);
}

/** A purchase or sale with its coin. */
export interface Trade extends Purchase {
  coin: NamedCoin;
  /** What a sale brought in above what those coins cost. Null when nobody knows, or for a purchase or gift. */
  gainUsd: number | null;
}

/** Everything someone bought and sold, the latest first, also of coins they no longer have. */
export async function listTrades(userId: string): Promise<Trade[]> {
  const byContract = await groupPurchases(userId);
  const names = await nameCoins(userId, [...byContract.keys()]);
  const trades = [...byContract].flatMap(([contract, purchases]) => {
    const coin = names.get(contract) ?? { contract, id: null, symbol: "", name: contract };
    const sales = measurePosition(purchases, 0, null)?.sales;
    return purchases.map((p) => ({ ...p, coin, gainUsd: sales?.get(p.id) ?? null }));
  });
  return trades.sort((a, b) => b.boughtOn.localeCompare(a.boughtOn));
}

/** The same trades in another currency, each at the rate of its day. */
export const inCurrency = (trades: Purchase[], rates: DailyRates | null): Purchase[] =>
  trades.map((trade) => {
    const rate = rates ? rates.on(trade.boughtOn) : 1;
    if (rate === null) {
      throw new ApiError(409, "There is no exchange rate for one of the days you bought or sold");
    }
    return { ...trade, paidUsd: trade.paidUsd * rate };
  });

/** The rates for a currency. Null for dollars, which need none. */
export async function readRates(currency: string): Promise<DailyRates | null> {
  const rates = await getDailyRates(currency);
  if (currency !== DOLLARS.code && !rates) {
    throw new ApiError(
      503,
      "There are no exchange rates just now. Try again in a minute, or look at it in US dollars."
    );
  }
  return rates;
}

type NamedTaxReport = TaxReport<NamedCoin> & {
  buyBacks: Array<BuyBack & { coin: NamedCoin }>;
  /** Coins given for others, where a country doesn't tax that. Elsewhere they are among the sales. */
  swaps: Array<{
    day: string;
    from: { coin: NamedCoin; amount: number };
    to: { coin: NamedCoin; amount: number };
    worth: number;
  }>;
  /** For France, the names of coins without a price on a day something was sold. */
  unpriced: string[];
  /** What every amount in it is in, also those that are called usd. */
  currency: string;
  /** The central bank the exchange rates are from. Null for an average of several, or dollars. */
  bank: string | null;
};

/**
 * What someone sold in a year, matched with what those coins had cost, and the rewards they got.
 * In another currency than dollars, each amount is turned into it at the rate of its own day.
 */
export async function readTaxReport(
  userId: string,
  year: number | null,
  method: TaxMethod = "first",
  currency = DOLLARS.code
): Promise<NamedTaxReport> {
  const [byContract, moves, rates] = await Promise.all([
    groupPurchases(userId),
    groupMoves(userId),
    readRates(currency),
  ]);
  // France looks at all coins together, and in Portugal a coin can take over what another cost.
  const isTogether = method === "france" || method === "portugal";
  const taxed = [...byContract].filter(
    ([, trades]) => isTogether || trades.some((t) => t.kind === "SELL" || t.isReward)
  );
  const names = await nameCoins(
    userId,
    taxed.map(([contract]) => contract)
  );
  const coins = taxed.map(([contract, trades]) => ({
    coin: names.get(contract) ?? { contract, id: null, symbol: "", name: contract },
    trades: inCurrency(trades, rates),
    moves: moves.get(contract),
  }));
  const { sold, swaps } = await matchAll(coins, rates, method);
  const report = reportYear(
    sold,
    coins.flatMap(({ coin, trades }) => listRewards(coin, trades)),
    year,
    method
  );
  const buyBacks = coins
    .flatMap(({ coin, trades }) =>
      findBuyBacks(trades, method, moves.get(coin.contract)).map((b) => ({ ...b, coin }))
    )
    .filter((b) => taxYearOf(b.soldOn, method) === report.year)
    .sort((a, b) => a.soldOn.localeCompare(b.soldOn));
  const unpriced = new Set(report.lots.flatMap((lot) => lot.whole?.unpriced ?? []));
  return {
    ...report,
    buyBacks,
    swaps: swaps
      .filter((swap) => taxYearOf(swap.day, method) === report.year)
      .map(({ day, from, to }) => ({
        day,
        from: { coin: from.coin, amount: from.trade.amount },
        to: { coin: to.coin, amount: to.trade.amount },
        worth: from.trade.paidUsd,
      })),
    unpriced: [...unpriced].map((contract) => names.get(contract)?.name ?? contract),
    currency,
    bank: rates?.bank ?? null,
  };
}

/** Everything that was sold, with what it cost by the rules of a country. */
async function matchAll(
  coins: CoinBook<NamedCoin>[],
  rates: DailyRates | null,
  method: TaxMethod
): Promise<{ sold: SoldLot<NamedCoin>[]; swaps: Swap<NamedCoin>[] }> {
  if (method === "france") return bookFrance(coins, rates);
  if (method === "portugal") return matchPortugal(coins);
  const sold = coins.flatMap(({ coin, trades, moves }) =>
    method === "average" || method === "brazil"
      ? matchAverage(coin, trades)
      : method === "uk"
        ? matchUk(coin, trades)
        : matchSales(coin, trades, moves, method)
  );
  return { sold, swaps: [] };
}

/** The French rules, with the price of every coin on each day something was sold. */
export async function bookFrance<Coin extends { contract: string }>(
  coins: CoinTrades<Coin>[],
  rates: DailyRates | null
): Promise<FrenchBook<Coin>> {
  const contracts = coins.map(({ coin }) => coin.contract);
  const prices = await getPricesOnDays(contracts, frenchSaleDays(coins)).catch(() => {
    throw new ApiError(503, "There are no past prices just now. Try again in a minute.");
  });
  return matchFrance(coins, (contract, day) => {
    const price = prices.get(day)?.get(contract);
    const rate = rates ? rates.on(day) : 1;
    return price && rate ? price * rate : null;
  });
}
