import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { syncWallet, type SyncResult } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { findPortfolio, walletsIn } from "@/lib/scope";

export const maxDuration = 60;

const TIME_BUDGET_MS = 40_000;

/**
 * POST /api/assets/sync: read balances from Ethereum. Body (optional): { walletId } for one wallet
 * or { portfolioId } for those in one portfolio.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = (await request.json().catch(() => null)) as {
    walletId?: unknown;
    portfolioId?: unknown;
  } | null;
  const text = (value: unknown) => (typeof value === "string" ? value : undefined);
  const walletId = text(body?.walletId);
  const portfolioId = text(body?.portfolioId);
  if (portfolioId) await findPortfolio(user.id, portfolioId);

  const wallets = await prisma.wallet.findMany({
    where: {
      ...walletsIn({ userId: user.id, portfolioId }),
      ...(walletId ? { id: walletId } : {}),
    },
    orderBy: { syncStartedAt: { sort: "asc", nulls: "first" } },
    select: { id: true, address: true },
  });
  if (walletId && wallets.length === 0) throw new ApiError(404, "Wallet not found");

  const started = Date.now();
  const results: SyncResult[] = [];
  for (const { id, address } of wallets) {
    if (Date.now() - started > TIME_BUDGET_MS) {
      // The longest-waiting wallets go first, so the next press starts with these.
      const message = "That took too long to read every wallet. Sync again for the rest.";
      const nothing = { added: 0, updated: 0, removed: 0 };
      results.push({ walletId: id, address, status: "error", ...nothing, message });
    } else results.push(await syncWallet(id));
  }
  return NextResponse.json({ results });
});
