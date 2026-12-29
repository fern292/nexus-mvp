import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { findsEveryToken } from "@/lib/chain";
import { placeOf } from "@/lib/coin-wallets";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import type { WalletHistory } from "@/lib/wallet-history";
import { readPast } from "@/lib/wallet-past";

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
    if (!placeOf(wallet.address) && !findsEveryToken())
      throw new ApiError(503, "Folioheron can't read past transactions here yet");
    if (!(await allowAttempt("wallet-history", user.id, { max: 6 }))) {
      throw new ApiError(429, "That's a lot of reading. Wait a minute.");
    }
    let data: WalletHistory;
    try {
      data = await readPast(user.id, wallet, wallets);
    } catch (err) {
      logError("[wallets] History failed:", err);
      throw new ApiError(502, "The wallet's past can't be read just now. Try again in a minute.");
    }
    return NextResponse.json({ data });
  }
);
