import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { asWrittenDown, walletName } from "@/lib/auto-rewards";
import { findsEveryToken } from "@/lib/chain";
import { nameCoins } from "@/lib/coin-names";
import { getMarket } from "@/lib/market-data";
import { readCoinHistory } from "@/lib/coin-history";
import { placeOf } from "@/lib/coin-wallets";
import { BITCOIN, ETHEREUM, isEthereumAddress, SOLANA } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { NATIVE } from "@/lib/tokens";
import { type Step, findTrades, readMovements, type WalletHistory } from "@/lib/wallet-history";
import { logError } from "@/lib/log";
import type { FoundTrade } from "@/lib/trade-files";

export const maxDuration = 60;

/** Capitals only mean something in the addresses of Bitcoin and Solana. */
const keyOfWallet = (address: string) =>
  isEthereumAddress(address) ? address.toLowerCase() : address;

/**
 * GET /api/wallets/[id]/history: what this wallet bought and sold, going by its transactions.
 * Nothing is saved. POST /api/purchases/import does that with the ones that are wanted.
 */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const wallets = await prisma.wallet.findMany({ where: { userId: user.id } });
    const { id } = await params;
    const wallet = wallets.find((w) => w.id === id);
    if (!wallet) throw new ApiError(404, "Wallet not found");
    const place = placeOf(wallet.address);
    if (!place && !findsEveryToken())
      throw new ApiError(503, "Folioheron can't read past transactions here yet");
    if (!(await allowAttempt("wallet-history", user.id, { max: 6 }))) {
      throw new ApiError(429, "That's a lot of reading. Wait a minute.");
    }
    const address = keyOfWallet(wallet.address);
    const own = new Set(wallets.map((w) => keyOfWallet(w.address)));
    let past: {
      steps: Step[];
      since: string | null;
      unread: string[];
      rewards?: { rewards: FoundTrade[]; since: string | null } | null;
    };
    try {
      [past] = await Promise.all([
        place ? readCoinHistory(address, place, own) : readMovements(address),
        // Coins are named from the list, which may not have been read yet.
        getMarket().catch(() => null),
      ]);
    } catch (err) {
      logError("[wallets] History failed:", err);
      throw new ApiError(502, "The wallet's past can't be read just now. Try again in a minute.");
    }
    const { steps, since, unread, rewards } = past;
    const contracts = steps.flatMap((step) => [...step.net.keys()]);
    const coins = await nameCoins(user.id, [NATIVE, ...contracts]);
    const names = new Map([...coins].map(([contract, { symbol }]) => [contract, symbol]));
    for (const { native } of [ETHEREUM, BITCOIN, SOLANA]) names.set(native.contract, native.symbol);
    const found = findTrades(address, steps, names, own);
    const nameOf = (owner: string) =>
      walletName(wallets.find((w) => keyOfWallet(w.address) === owner)!);
    const moves = found.moves
      .map((move) => ({ ...move, from: nameOf(move.from), to: nameOf(move.to) }))
      // Two wallets can have been given one name.
      .filter(({ from, to }) => from.toLowerCase() !== to.toLowerCase());
    const isUnread = rewards === null;
    const staking =
      isUnread || rewards?.rewards.length ? { isUnread, since: rewards?.since ?? null } : null;
    const trades = [
      ...found.trades,
      ...(await asWrittenDown(user.id, walletName(wallet), rewards?.rewards ?? [])),
    ];
    const data: WalletHistory = { ...found, trades, moves, since, unread, staking };
    return NextResponse.json({ data });
  }
);
