import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { findsEveryToken } from "@/lib/chain";
import { nameCoins } from "@/lib/coin-names";
import { getMarket } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { NATIVE } from "@/lib/tokens";
import { findTrades, readMovements, type WalletHistory } from "@/lib/wallet-history";

export const maxDuration = 60;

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
    if (!findsEveryToken()) throw new ApiError(503, "Nexus can't read past transactions here yet");
    if (!(await allowAttempt("wallet-history", user.id, { max: 6 }))) {
      throw new ApiError(429, "That's a lot of reading. Wait a minute.");
    }
    const address = wallet.address.toLowerCase();
    let movements;
    try {
      [movements] = await Promise.all([
        readMovements(address),
        // Coins are named from the list, which may not have been read yet.
        getMarket().catch(() => null),
      ]);
    } catch (err) {
      console.error("[wallets] History failed:", err instanceof Error ? err.message : err);
      throw new ApiError(502, "The wallet's past can't be read just now. Try again in a minute.");
    }
    const { transfers, since } = movements;
    const contracts = transfers.flatMap((t) => t.rawContract.address?.toLowerCase() ?? []);
    const coins = await nameCoins(user.id, [NATIVE, ...contracts]);
    const names = new Map([...coins].map(([contract, { symbol }]) => [contract, symbol]));
    names.set(NATIVE, "ETH");
    const own = new Set(wallets.map((w) => w.address.toLowerCase()));
    const data: WalletHistory = { ...findTrades(address, transfers, names, own), since };
    return NextResponse.json({ data });
  }
);
