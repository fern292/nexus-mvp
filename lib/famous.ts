import { ApiError } from "@/lib/api";
import { readAddress } from "@/lib/bitcoin-network";
import { peekBalances } from "@/lib/chain";
import {
  BIG_USD,
  FAMOUS,
  type FamousCoin,
  type FamousDetails,
  type FamousMove,
  famousOwner,
  type FamousOwner,
  type FamousSummary,
  FOLLOW_FROM,
  type LatestMove,
  MAX_LATEST,
} from "@/lib/famous-list";
import { formatAmount, formatUsd, toAmount } from "@/lib/format";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import { BITCOIN, NETWORKS, owedCoin } from "@/lib/networks";
import { notify } from "@/lib/notify";
import { getPrices } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import type { Token } from "@/lib/tokens";

const KEY = "famous";
const READ_MS = 15_000;
const TELL_MS = 20_000;
const AT_ONCE = 4;
const MAX_MOVES = 50;
const KEEP_MOVES_MS = 366 * 24 * 60 * 60 * 1000;

const PLACES = (["ethereum", "arbitrum"] as const).map((key) => {
  const network = NETWORKS.find((n) => n.key === key)!;
  // Only coins that come with Folioheron: anyone can send a worthless one to a famous wallet.
  // What is lent out has the key of the coin itself, and would count that one twice.
  const own = network.tokens.filter((t) => !t.lentOn && !owedCoin(t.contract));
  const coins = [network.native, ...own];
  return { key, network, coins, contracts: coins.map((c) => c.contract) };
});
const COINS = new Map<string, Token>(
  [BITCOIN.native, ...PLACES.flatMap((p) => p.coins)].map((c) => [c.contract, c])
);

/** How much of each coin all wallets of one owner hold together, in its smallest unit. */
type Amounts = Record<string, string>;
interface Stored {
  owners: Record<string, { wallets: string; readAt: string; amounts: Amounts }>;
  prices: Record<string, number>;
}

/** Another list of wallets holds something else, without anything having moved. */
const walletsOf = (o: FamousOwner) =>
  [...(o.bitcoin ?? []), ...(o.ethereum ?? []), ...(o.arbitrum ?? [])].join(",");

/** What each owner holds. A coin is left out when one of the wallets didn't say how much it has. */
async function readAmounts(owners: FamousOwner[]): Promise<Map<string, Amounts>> {
  const until = Date.now() + READ_MS;
  const sats = new Map<string, bigint>();
  const [, ...balances] = await Promise.all([
    inParallel(
      owners.flatMap((o) => o.bitcoin ?? []),
      AT_ONCE,
      until,
      async (address) => {
        const read = await readAddress(address, until).catch((err) => {
          logError("[famous] Bitcoin failed:", err);
        });
        if (read) sats.set(address, read.sats);
      }
    ),
    ...PLACES.map(async ({ key, network, contracts }) => {
      const wallets = owners.flatMap((o) => o[key] ?? []);
      if (wallets.length === 0) return null;
      return peekBalances(
        wallets.map((address) => ({ address, contracts })),
        network
      ).catch((err) => {
        logError(`[famous] ${network.name} failed:`, err);
        return null;
      });
    }),
  ]);

  return new Map(
    owners.map((owner) => {
      const sums = new Map<string, bigint | null>();
      const add = (contract: string, amount: string | bigint | undefined) => {
        const before = sums.get(contract);
        const isKnown = amount !== undefined && before !== null;
        sums.set(contract, isKnown ? (before ?? BigInt(0)) + BigInt(amount) : null);
      };
      for (const address of owner.bitcoin ?? []) add(BITCOIN.native.contract, sats.get(address));
      PLACES.forEach(({ key, contracts }, i) => {
        for (const address of owner[key] ?? []) {
          for (const contract of contracts) add(contract, balances[i]?.get(address)?.get(contract));
        }
      });
      const known = [...sums].filter((entry): entry is [string, bigint] => entry[1] !== null);
      return [owner.id, Object.fromEntries(known.map(([c, sum]) => [c, String(sum)]))];
    })
  );
}

interface Move {
  famousId: string;
  contract: string;
  amount: number;
  valueUsd: number;
}

/** What came or went and is worth a lot. A price that changed is no move. */
export function findMoves(
  famousId: string,
  before: Amounts,
  after: Amounts,
  prices: Record<string, number>
): Move[] {
  return Object.keys(after).flatMap((contract) => {
    // One that Folioheron only looks for since today didn't arrive today.
    if (!(contract in before) || !prices[contract]) return [];
    const difference = BigInt(after[contract]) - BigInt(before[contract]);
    const isLess = difference < BigInt(0);
    const size = toAmount(
      String(isLess ? -difference : difference),
      COINS.get(contract)?.decimals ?? 18
    );
    const amount = isLess ? -size : size;
    const valueUsd = amount * prices[contract];
    return Math.abs(valueUsd) >= BIG_USD ? [{ famousId, contract, amount, valueUsd }] : [];
  });
}

/** The larger of two moves first, whichever way they went. */
const bySize = (a: { valueUsd: number }, b: { valueUsd: number }) =>
  Math.abs(b.valueUsd) - Math.abs(a.valueUsd);

/** Tell whoever wants to know. One message for each owner, however many coins moved. */
async function tellFollowers(moves: Move[]): Promise<number> {
  let told = 0;
  for (const [famousId, own] of Map.groupBy(moves, (m) => m.famousId)) {
    const [largest] = own.sort(bySize);
    const follows = await prisma.famousFollow.findMany({
      where: { famousId, minUsd: { lte: Math.floor(Math.abs(largest.valueUsd)) } },
      select: { userId: true },
    });
    const what = `${formatAmount(Math.abs(largest.amount))} ${COINS.get(largest.contract)?.symbol}`;
    const worth = formatUsd(Math.abs(largest.valueUsd));
    await inParallel(follows, AT_ONCE, Date.now() + TELL_MS, async ({ userId }) => {
      await notify({
        userId,
        title: `${famousOwner(famousId)?.name} made a big move`,
        message:
          largest.amount < 0
            ? `${what}, worth ${worth}, left its wallets.`
            : `${what}, worth ${worth}, came into its wallets.`,
        path: `/market/famous-wallets/${famousId}`,
        isPublic: true,
      })
        .then(() => told++)
        .catch((err) => logError("[famous] Telling failed:", err));
    });
  }
  return told;
}

async function readStored(): Promise<Stored | null> {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  return (row?.data as unknown as Stored | null) ?? null;
}

/**
 * Look at all of them again, and tell their followers what moved since the last time. Says how
 * many it told. Does nothing when someone else just did.
 */
export async function checkFamous(): Promise<number> {
  if (!(await claim(KEY))) return 0;
  const stored = await readStored();
  const read = await readAmounts(FAMOUS);
  const before = (owner: FamousOwner) => {
    const last = stored?.owners[owner.id];
    return last?.wallets === walletsOf(owner) ? last : undefined;
  };
  // Also what is all gone now, as it may be worth telling.
  const held = FAMOUS.flatMap((o) => [read.get(o.id)!, before(o)?.amounts ?? {}]).flatMap(
    (amounts) => Object.keys(amounts).filter((contract) => amounts[contract] !== "0")
  );
  const quotes = await getPrices(held);
  const prices = {
    ...stored?.prices,
    ...Object.fromEntries([...quotes].map(([contract, { usd }]) => [contract, usd])),
  };

  // One wrong answer would tell everybody that billions left, so a big move is looked at twice.
  const movesOf = (owner: FamousOwner, amounts: Amounts) =>
    findMoves(owner.id, before(owner)?.amounts ?? {}, amounts, prices);
  const moved = FAMOUS.filter((o) => movesOf(o, read.get(o.id)!).length > 0);
  const again = moved.length > 0 ? await readAmounts(moved) : new Map<string, Amounts>();

  const now = new Date();
  const moves: Move[] = [];
  const owners: Stored["owners"] = {};
  for (const owner of FAMOUS) {
    const last = before(owner);
    const amounts = { ...read.get(owner.id)! };
    const second = again.get(owner.id);
    if (second) {
      const sure = new Set(movesOf(owner, second).map((m) => m.contract));
      for (const move of movesOf(owner, amounts)) {
        // Left as it was, so that the next look decides.
        if (sure.has(move.contract)) moves.push(move);
        else amounts[move.contract] = last!.amounts[move.contract];
      }
    }
    if (Object.keys(amounts).length === 0) {
      if (last) owners[owner.id] = last;
      continue;
    }
    owners[owner.id] = {
      wallets: walletsOf(owner),
      readAt: now.toISOString(),
      amounts: { ...last?.amounts, ...amounts },
    };
  }

  await prisma.$transaction([
    prisma.famousMove.createMany({ data: moves }),
    prisma.famousMove.deleteMany({
      where: { createdAt: { lt: new Date(now.getTime() - KEEP_MOVES_MS) } },
    }),
    save(KEY, { owners, prices } satisfies Stored),
  ]);
  return tellFollowers(moves);
}

/** What was read last. The very first visitor waits until it has been. */
async function readFamous(): Promise<Stored> {
  const stored = await readStored();
  if (stored) return stored;
  await checkFamous();
  const found = await readStored();
  if (!found)
    throw new ApiError(502, "These wallets can't be read just now. Try again in a minute.");
  return found;
}

const coinsOf = ({ owners, prices }: Stored, id: string): FamousCoin[] =>
  Object.entries(owners[id]?.amounts ?? {})
    .flatMap(([contract, balance]) => {
      const coin = COINS.get(contract);
      const price = prices[contract];
      if (!coin || !price || balance === "0") return [];
      const amount = toAmount(balance, coin.decimals);
      const { symbol, name } = coin;
      return [{ contract, symbol, name, amount, valueUsd: amount * price }];
    })
    .sort(bySize);

const toMove = (m: Omit<FamousMove, "symbol" | "createdAt"> & { createdAt: Date }): FamousMove => ({
  contract: m.contract,
  symbol: COINS.get(m.contract)?.symbol ?? "",
  amount: m.amount,
  valueUsd: m.valueUsd,
  createdAt: m.createdAt.toISOString(),
});

const sum = (coins: FamousCoin[]) => coins.reduce((total, c) => total + c.valueUsd, 0);

/** Every famous wallet that could be read, the richest first. */
export async function listFamous(): Promise<FamousSummary[]> {
  const stored = await readFamous();
  const last = await prisma.famousMove.findMany({
    distinct: ["famousId"],
    orderBy: [{ famousId: "asc" }, { createdAt: "desc" }],
  });
  return FAMOUS.filter(({ id }) => stored.owners[id])
    .map(({ id }) => {
      const coins = coinsOf(stored, id);
      const move = last.find((m) => m.famousId === id);
      return {
        id,
        totalUsd: sum(coins),
        coins: coins.slice(0, 3),
        lastMove: move ? toMove(move) : null,
      };
    })
    .sort((a, b) => b.totalUsd - a.totalUsd);
}

/** The latest moves of all of them together, from so many dollars up. */
export async function listMoves(from: number | string = BIG_USD): Promise<LatestMove[]> {
  const least = Number(from);
  if (!isFollowFrom(least)) throw new ApiError(400, "Choose how big a move has to be");
  const moves = await prisma.famousMove.findMany({
    where: {
      // One that was taken off the list has no page anymore.
      famousId: { in: FAMOUS.map((o) => o.id) },
      OR: [{ valueUsd: { gte: least } }, { valueUsd: { lte: -least } }],
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_LATEST,
  });
  return moves.map((m) => ({ id: m.id, famousId: m.famousId, ...toMove(m) }));
}

export async function readFamousOwner(id: string): Promise<FamousDetails> {
  requireFamous(id);
  const stored = await readFamous();
  if (!stored.owners[id]) {
    throw new ApiError(502, "These wallets can't be read just now. Try again in a minute.");
  }
  const moves = await prisma.famousMove.findMany({
    where: { famousId: id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_MOVES,
  });
  const coins = coinsOf(stored, id);
  return {
    id,
    totalUsd: sum(coins),
    coins,
    lastMove: moves[0] ? toMove(moves[0]) : null,
    moves: moves.map(toMove),
    readAt: stored.owners[id].readAt,
  };
}

function requireFamous(id: string) {
  if (!famousOwner(id)) throw new ApiError(404, "There is no such famous wallet");
}

/** Whether it is one of the amounts there are to choose from. */
export const isFollowFrom = (value: unknown): value is number =>
  FOLLOW_FROM.includes(value as number);

export async function followFamous(userId: string, famousId: string, minUsd: unknown) {
  requireFamous(famousId);
  if (!isFollowFrom(minUsd)) throw new ApiError(400, "Choose how big a move has to be");
  await prisma.famousFollow.upsert({
    where: { userId_famousId: { userId, famousId } },
    create: { userId, famousId, minUsd },
    update: { minUsd },
  });
}

export async function unfollowFamous(userId: string, famousId: string) {
  requireFamous(famousId);
  await prisma.famousFollow.deleteMany({ where: { userId, famousId } });
}
