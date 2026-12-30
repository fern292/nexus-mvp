import { isAddress } from "viem";
import { ApiError } from "@/lib/api";
import {
  fetchCoin,
  getMarket,
  marketCoins,
  normalAddress,
  readAddresses,
  readStored,
  type MarketCoin,
} from "@/lib/market-data";
import { formatAddress, toAmount } from "@/lib/format";
import { getMoves, getPrices } from "@/lib/prices";
import { elsewhere, ETHEREUM, splitKey } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { assetsIn, withLock } from "@/lib/scope";
import { lookUpToken } from "@/lib/token-search";
import { COIN_PREFIX } from "@/lib/tokens";
import { logError } from "@/lib/log";

export const MAX_WATCHED = 200;
export const MAX_IMPORTED = 50;
const MAX_IMPORTED_DEMO = 5;

/** A coin as the page lists it. One only Ethereum knows has no id, and gaps where data is. */
export type ListedCoin = Omit<MarketCoin, "id" | "image"> & { id: string | null };

export interface Pick {
  contract: string;
  isWatched: boolean;
  isImported: boolean;
  /** What to show for it when it isn't among the largest. */
  coin: ListedCoin | null;
}

/** Without the address of its picture, which only the server needs. */
function listed(coin: MarketCoin): ListedCoin {
  const { image, ...rest } = coin;
  void image;
  return rest;
}

export async function listMarket() {
  const { coins, totals, fetchedAt } = await getMarket();
  return { data: coins.filter((c) => c.isTop).map(listed), totals, fetchedAt };
}

export async function listPicks(userId: string): Promise<Pick[]> {
  const picks = await prisma.marketPick.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  if (picks.length === 0) return [];
  const byId = new Map((await marketCoins()).map((c) => [c.id, c]));

  // Tokens the market service doesn't have. They still have a price when someone trades them.
  const unknown = picks.filter((p) => !p.coinId).map((p) => p.contract);
  let prices: Awaited<ReturnType<typeof getPrices>> = new Map();
  let moves: Awaited<ReturnType<typeof getMoves>> | undefined;
  if (unknown.length > 0) {
    try {
      [prices, moves] = await Promise.all([getPrices(unknown), getMoves(unknown)]);
    } catch (err) {
      logError("[market] Prices failed:", err);
    }
  }

  return picks.map(({ contract, coinId, symbol, name, isWatched, isImported }) => {
    const known = coinId ? byId.get(coinId) : undefined;
    const price = prices.get(contract);
    return {
      contract,
      isWatched,
      isImported,
      coin: known
        ? known.isTop
          ? null
          : listed(known)
        : {
            id: coinId,
            contract,
            symbol,
            name,
            isTop: false,
            rank: null,
            price: price?.usd ?? null,
            marketCap: null,
            volume24h: null,
            supply: null,
            change24h: price?.change24h ?? null,
            ...(moves?.(contract) ?? { change1h: null, change7d: null }),
          },
    };
  });
}

/** What the price service knows a coin by. */
/** The same as last fetched, without asking anyone. Null when nobody opened the page yet. */
export async function storedMarket() {
  const market = await readStored();
  if (!market) return null;
  const { coins, totals, fetchedAt } = market;
  return { data: coins.filter((c) => c.isTop).map(listed), totals, fetchedAt };
}

/** One coin as last fetched, in the way someone who isn't signed in gets to see it. */
export async function storedCoin(id: string) {
  const coin = (await marketCoins()).find((c) => c.id === id || c.contract === id);
  if (!coin) return null;
  return { data: { coin: listed(coin), held: null, purchases: [], note: null, remindAt: null } };
}

export const priceKey = ({ id, contract }: { id: string | null; contract: string }) =>
  id ? `${COIN_PREFIX}${id}` : contract;

/** CoinGecko's name for a token, by the network it is on. */
function idAt({ ethereum, other }: Awaited<ReturnType<typeof readAddresses>>, contract: string) {
  const place = splitKey(contract);
  if (!place) return undefined;
  return (place.network === ETHEREUM ? ethereum : other)[place.address];
}

/** A coin someone has in a portfolio though it isn't on the list, with whatever is known of it. */
async function findHeldCoin(userId: string, contract: string): Promise<ListedCoin | null> {
  const asset = await prisma.asset.findFirst({
    where: { AND: [assetsIn({ userId }), { contract }] },
  });
  if (!asset) return null;
  try {
    const id = contract.startsWith(COIN_PREFIX)
      ? contract.slice(COIN_PREFIX.length)
      : idAt(await readAddresses(), contract);
    const coin = id && (await fetchCoin(id));
    // Under the key it is held by, as one coin can have had several contracts.
    if (coin) return { ...listed(coin), contract };
  } catch (err) {
    logError("[market] Held coin failed:", err);
  }
  return {
    id: null,
    contract,
    symbol: asset.symbol ?? "",
    name: asset.name || asset.symbol || contract,
    isTop: false,
    rank: null,
    price: asset.priceUsd,
    marketCap: null,
    volume24h: null,
    supply: null,
    change1h: null,
    change24h: asset.change24h,
    change7d: null,
  };
}

/**
 * One coin of the list, or one this person added or has, by CoinGecko's name for it or by
 * contract.
 */
export async function findCoin(userId: string | null, key: string): Promise<ListedCoin> {
  let failure: unknown;
  const { coins } = await getMarket().catch((err) => {
    failure = err;
    return { coins: [] };
  });
  const coin = coins.find((c) => c.id === key) ?? coins.find((c) => c.contract === key);
  if (coin) return listed(coin);
  // Someone who isn't signed in only gets to see what is on the list.
  if (!userId) {
    if (failure) throw failure;
    throw new ApiError(404, "That coin isn't on the list. Sign in to add it by its address.");
  }
  const pick = (await listPicks(userId)).find((p) => p.contract === key);
  if (pick?.coin) return pick.coin;
  const held = await findHeldCoin(userId, key);
  if (held) return held;
  if (failure) throw failure;
  throw new ApiError(404, "That coin isn't on the list. You can add it by its contract address.");
}

/** How much of a token someone has in all their portfolios, and where. Null when they have none. */
export async function readHeld(userId: string, contract: string, price: number | null) {
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId }), { contract }], balance: { not: "0" } },
    select: {
      balance: true,
      decimals: true,
      chainId: true,
      lentOn: true,
      wallet: { select: { address: true, label: true, ensName: true } },
      portfolio: { select: { id: true, name: true } },
    },
  });
  if (assets.length === 0) return null;
  const amount = assets.reduce((sum, a) => sum + toAmount(a.balance, a.decimals), 0);
  const places = assets.map(({ wallet, portfolio, chainId }) => {
    if (!wallet) return portfolio!.name;
    const name = wallet.label || wallet.ensName || formatAddress(wallet.address);
    const network = elsewhere(chainId, contract);
    return network ? `${name} on ${network}` : name;
  });
  return {
    amount,
    valueUsd: price === null ? null : amount * price,
    places: [...new Set(places)],
    /** What is lent out, by the service it is lent out on. */
    lent: assets.flatMap((a) =>
      a.lentOn ? [{ service: a.lentOn, amount: toAmount(a.balance, a.decimals) }] : []
    ),
    /** What is in portfolios kept by hand. The rest is in wallets. */
    typed: assets.flatMap((a) =>
      a.portfolio ? [{ ...a.portfolio, amount: toAmount(a.balance, a.decimals) }] : []
    ),
  };
}

/** Put a coin on the watch list, or take it off. */
export async function setWatched(userId: string, contract: string, isWatched: boolean) {
  const coin = (await marketCoins()).find((c) => c.contract === contract);
  await withLock(userId, async (tx) => {
    const key = { userId_contract: { userId, contract } };
    const existing = await tx.marketPick.findUnique({ where: key });
    if (!isWatched) {
      if (existing?.isImported) await tx.marketPick.update({ where: key, data: { isWatched } });
      else if (existing) await tx.marketPick.delete({ where: key });
      return;
    }
    if (!existing && !coin) throw new ApiError(404, "That coin isn't on the list");
    if ((await tx.marketPick.count({ where: { userId, isWatched: true } })) >= MAX_WATCHED) {
      throw new ApiError(400, `You can watch up to ${MAX_WATCHED} coins`);
    }
    if (existing) await tx.marketPick.update({ where: key, data: { isWatched } });
    else {
      const { id: coinId, symbol, name } = coin!;
      await tx.marketPick.create({ data: { userId, contract, coinId, symbol, name, isWatched } });
    }
  });
}

/** Take out a coin someone added. One that is watched goes from the watch list too. */
export const removeImported = (userId: string, contract: string) =>
  prisma.marketPick.deleteMany({ where: { userId, contract, isImported: true } });

/** The coin behind a contract address on any network, or a token read from Ethereum itself. */
async function findByAddress(address: string) {
  let id: string | undefined;
  try {
    const { ethereum, other } = await readAddresses();
    id = ethereum[address] ?? other[address];
    if (id) {
      const coin = (await marketCoins()).find((c) => c.id === id) ?? (await fetchCoin(id));
      if (coin) return { ...coin, coinId: coin.id };
    }
  } catch (err) {
    logError("[market] Import failed:", err);
    throw new ApiError(502, "The market can't be read just now. Try again in a minute.");
  }

  if (isAddress(address, { strict: false })) {
    let token;
    try {
      token = await lookUpToken(address);
    } catch (err) {
      logError("[market] Lookup failed:", err);
      throw new ApiError(502, "Ethereum couldn't be reached to look that address up. Try again.");
    }
    if (token) return { ...token, coinId: null, isTop: false };
  }
  throw new ApiError(
    404,
    "No coin found at that address. A token too new for CoinGecko has to be on Ethereum."
  );
}

/** Add a coin to someone's market page by its contract address. */
export async function importCoin(user: { id: string; isDemo: boolean }, input: unknown) {
  const address = normalAddress(typeof input === "string" ? input.trim() : "");
  if (address.length < 20 || address.length > 200 || /\s/.test(address)) {
    throw new ApiError(400, "Paste the coin's whole contract address");
  }
  // Each one is looked up at outside services, and a demo costs nothing to open.
  if (user.isDemo && !(await allowAttempt("demo-import", user.id, { max: 10 }))) {
    throw new ApiError(429, "That's a lot of coins. Wait a minute.");
  }
  const { contract, coinId, symbol, name, isTop, ...rest } = await findByAddress(address);
  const looksLike = "looksLike" in rest ? rest.looksLike : undefined;
  const isUnlisted = !coinId && !("listed" in rest && rest.listed);
  if (!isTop) {
    const max = user.isDemo ? MAX_IMPORTED_DEMO : MAX_IMPORTED;
    await withLock(user.id, async (tx) => {
      const key = { userId_contract: { userId: user.id, contract } };
      const existing = await tx.marketPick.findUnique({ where: key });
      if (existing?.isImported) return;
      if ((await tx.marketPick.count({ where: { userId: user.id, isImported: true } })) >= max) {
        throw new ApiError(
          400,
          `You can add up to ${max} coins${user.isDemo ? " in the demo" : ""}`
        );
      }
      await tx.marketPick.upsert({
        where: key,
        create: { userId: user.id, contract, coinId, symbol, name, isImported: true },
        update: { isImported: true },
      });
    });
  }
  return { contract, symbol, name, wasThere: isTop, isUnlisted, looksLike };
}
