import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;

/** POST /api/assets/sync: read balances from Ethereum. Body (optional): { walletId } */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = (await request.json().catch(() => null)) as { walletId?: unknown } | null;
  const walletId = typeof body?.walletId === "string" ? body.walletId : undefined;

  const wallets = await prisma.wallet.findMany({
    where: { userId: user.id, ...(walletId ? { id: walletId } : {}) },
    select: { id: true },
  });
  if (wallets.length === 0) throw new ApiError(404, "Wallet not found");

  const results = [];
  for (const wallet of wallets) results.push(await syncWallet(wallet.id));
  return NextResponse.json({ results });
});
