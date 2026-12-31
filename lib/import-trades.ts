import { readSpentAs, type SpentAs } from "@/lib/spent";
import { ApiError } from "@/lib/api";
import { coinsBySymbol, nameCoins, type NamedCoin } from "@/lib/coin-names";
import { priceKey } from "@/lib/market";
import { getMarket } from "@/lib/market-data";
import { getPricesOn } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { MAX_PURCHASES, parseDay, parsePlace, readTarget } from "@/lib/purchases";
import { refreshPrices, takeSnapshot } from "@/lib/portfolio";
import { applyTrades } from "@/lib/typed-amounts";
import { allowAttempt } from "@/lib/rate-limit";
import { withLock } from "@/lib/scope";
import { logError } from "@/lib/log";
import type { FoundMove } from "@/lib/trade-files";

interface Trade {
  kind: "BUY" | "SELL";
  isReward: boolean;
  spentAs: SpentAs | null;
  day: Date;
  symbol: string;
  contract: string | null;
  amount: number;
  usd: number | null;
  /** Where it happened, if the file says so. */
  place: string | null;
}

export interface ImportedCoin extends NamedCoin {
  purchases: number;
  sales: number;
  rewards: number;
  /** For how many the dollars come from that day's price, because the file didn't have them. */
  estimated: number;
}

export interface ImportAnswer {
  coins: ImportedCoin[];
  /** Trades that were written down before. */
  known: number;
  unreadable: number;
  /** Symbols that no coin goes by. */
  unknownSymbols: string[];
  /** Coins with a trade nobody knows the price of. */
  unpriced: string[];
  /** Symbols of coins the file sells more of than there are, so that they end at nothing. */
  oversold: string[];
  /** Coins that went in or out. Someone has to say where before they can be written down. */
  moves: Array<FoundMove & { contract: string }>;
  /** The new ones, by id, once they are saved. */
  saved: string[] | null;
}

/** A trade as the browser read it. Null when it makes no sense. */
function parseTrade(input: unknown): Trade | null {
  const { kind, isReward, spentAs, day, symbol, contract, amount, usd, place } = (input ??
    {}) as Record<string, unknown>;
  if (kind !== "BUY" && kind !== "SELL") return null;
  if (typeof symbol !== "string" || symbol === "" || symbol.length > 40) return null;
  if (typeof amount !== "number" || !(amount > 0 && amount < 1e15)) return null;
  if (usd !== null && (typeof usd !== "number" || !(usd >= 0 && usd < 1e12))) return null;
  try {
    const key = typeof contract === "string" && contract.length <= 200 ? contract : null;
    return {
      kind,
      isReward: kind === "BUY" && isReward === true,
      spentAs: readSpentAs(spentAs, kind),
      day: parseDay(day),
      symbol,
      contract: key,
      amount,
      usd,
      place: parsePlace(place) ?? null,
    };
  } catch {
    return null;
  }
}

/** A move as the browser read it. Null when it makes no sense. */
function parseFoundMove(input: unknown): FoundMove | null {
  const { day, symbol, amount, isIn } = (input ?? {}) as Record<string, unknown>;
  if (typeof symbol !== "string" || symbol === "" || symbol.length > 40) return null;
  if (typeof amount !== "number" || !(amount > 0 && amount < 1e15)) return null;
  try {
    return { day: dayText(parseDay(day)), symbol, amount, isIn: isIn === true };
  } catch {
    return null;
  }
}

const dayText = (day: Date) => day.toISOString().slice(0, 10);

/** The same coin, day, side and amount is the same trade, however it was written down. */
const mark = (t: { contract: string; kind: string; boughtOn: Date; amount: number }) =>
  [t.contract, t.kind, dayText(t.boughtOn), Number(t.amount.toPrecision(9))].join("|");

const PRICE_LOOKUPS = 8; // days at the same time

/** What coins cost on the days asked for, by day and contract. */
async function readPrices(wanted: Array<{ coin: NamedCoin; day: Date }>) {
  const days = new Map<number, Map<string, NamedCoin>>();
  for (const { coin, day } of wanted) {
    const coins = days.get(day.getTime()) ?? new Map<string, NamedCoin>();
    days.set(day.getTime(), coins.set(priceKey(coin), coin));
  }
  const queue = [...days];
  const prices = new Map<string, number>();
  const work = async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [time, coins] = next;
      const found = await getPricesOn([...coins.keys()], new Date(time));
      for (const [key, usd] of found) prices.set(`${time}|${coins.get(key)!.contract}`, usd);
    }
  };
  try {
    await Promise.all(Array.from({ length: PRICE_LOOKUPS }, work));
  } catch (err) {
    logError("[import] Prices failed:", err);
    throw new ApiError(502, "Prices of those days can't be read just now. Try again in a minute.");
  }
  return prices;
}

/**
 * Bring in trades from a file: say what would be added, or add it when `save` is set. `leaveOut`
 * has the contracts of coins that weren't wanted. With the `portfolioId` of one kept by hand, the
 * trades also change how much there is in it. `place` is the exchange or wallet the file is from.
 */
export async function importTrades(
  user: { id: string },
  body: Record<string, unknown>
): Promise<ImportAnswer> {
  const input = Array.isArray(body.trades) ? body.trades : [];
  const inputMoves = Array.isArray(body.moves) ? body.moves : [];
  if (input.length + inputMoves.length === 0) {
    throw new ApiError(400, "There are no purchases or sales in that file");
  }
  if (Math.max(input.length, inputMoves.length) > MAX_PURCHASES) {
    throw new ApiError(
      400,
      `That file has more than ${MAX_PURCHASES} purchases and sales. Download a shorter period.`
    );
  }
  if (!(await allowAttempt("import-trades", user.id))) {
    throw new ApiError(429, "That's a lot of files. Wait a minute.");
  }
  const place = parsePlace(body.place) ?? null;
  const leaveOut = new Set(Array.isArray(body.leaveOut) ? body.leaveOut : []);

  // Without the list only a few hundred coins are known by their symbol.
  await getMarket().catch((err) => {
    logError("[import] Market failed:", err);
  });
  const trades = input.map(parseTrade).filter((t) => t !== null);
  const [bySymbol, byContract, existing] = await Promise.all([
    coinsBySymbol(),
    nameCoins(
      user.id,
      trades.flatMap((t) => t.contract ?? [])
    ),
    prisma.purchase.findMany({
      where: { userId: user.id },
      select: { contract: true, kind: true, boughtOn: true, amount: true },
    }),
  ]);
  if (bySymbol.size === 0) throw new ApiError(502, "The list of coins can't be read just now");

  const unknownSymbols = new Set<string>();
  const matched = trades.flatMap((trade) => {
    const coin = trade.contract ? byContract.get(trade.contract) : bySymbol.get(trade.symbol);
    if (!coin) unknownSymbols.add(trade.symbol);
    return coin && !leaveOut.has(coin.contract) ? [{ ...trade, coin }] : [];
  });

  const foundMoves = inputMoves.map(parseFoundMove).filter((m) => m !== null);
  const moves = foundMoves.flatMap((move) => {
    const coin = bySymbol.get(move.symbol);
    if (!coin) unknownSymbols.add(move.symbol);
    return coin ? [{ ...move, contract: coin.contract }] : [];
  });

  // Two equal trades on one day are two trades, so each one written down stands for only one.
  const before = new Map<string, number>();
  for (const row of existing) before.set(mark(row), (before.get(mark(row)) ?? 0) + 1);
  const fresh = matched.filter(({ coin, kind, day, amount }) => {
    const key = mark({ contract: coin.contract, kind, boughtOn: day, amount });
    const count = before.get(key) ?? 0;
    if (count > 0) before.set(key, count - 1);
    return count === 0;
  });

  const prices = await readPrices(fresh.filter((t) => t.usd === null));
  const coins = new Map<string, ImportedCoin>();
  const unpriced = new Set<string>();
  const data = fresh.flatMap(({ coin, kind, isReward, spentAs, day, amount, usd, place: own }) => {
    const price = prices.get(`${day.getTime()}|${coin.contract}`);
    const paidUsd = usd ?? (price === undefined ? null : price * amount);
    if (paidUsd === null) {
      unpriced.add(coin.symbol);
      return [];
    }
    const { contract } = coin;
    const sum = coins.get(contract) ?? {
      ...coin,
      purchases: 0,
      sales: 0,
      rewards: 0,
      estimated: 0,
    };
    if (isReward) sum.rewards++;
    else if (kind === "BUY") sum.purchases++;
    else sum.sales++;
    if (usd === null) sum.estimated++;
    coins.set(contract, sum);
    const trade = { kind, isReward, spentAs, boughtOn: day, amount, paidUsd, place: own ?? place };
    return [{ userId: user.id, contract, ...trade }];
  });
  if (existing.length + data.length > MAX_PURCHASES) {
    throw new ApiError(400, `You can keep up to ${MAX_PURCHASES} purchases and sales`);
  }

  let saved: string[] | null = null;
  let oversold: string[] = [];
  if (body.save === true) {
    const rows = await withLock(user.id, async (tx) => {
      // Someone pressing the button twice mustn't get everything twice.
      if ((await tx.purchase.count({ where: { userId: user.id } })) !== existing.length) {
        throw new ApiError(409, "Your purchases just changed. Choose the file again.");
      }
      const portfolioId = await readTarget(tx, user.id, body.portfolioId);
      const added = data.map((trade) => ({ ...trade, portfolioId }));
      oversold = await applyTrades(tx, user.id, { added, strict: false });
      return tx.purchase.createManyAndReturn({ data: added, select: { id: true } });
    });
    saved = rows.map((row) => row.id);
    if (body.portfolioId) {
      await refreshPrices(user.id);
      await takeSnapshot(user.id);
    }
  }
  const count = (c: ImportedCoin) => c.purchases + c.sales + c.rewards;
  return {
    coins: [...coins.values()].sort((a, b) => count(b) - count(a) || a.name.localeCompare(b.name)),
    known: matched.length - fresh.length,
    unreadable: input.length - trades.length + inputMoves.length - foundMoves.length,
    unknownSymbols: [...unknownSymbols].sort(),
    unpriced: [...unpriced].sort(),
    oversold: oversold.map((contract) => coins.get(contract)?.symbol ?? contract).sort(),
    moves,
    saved,
  };
}
