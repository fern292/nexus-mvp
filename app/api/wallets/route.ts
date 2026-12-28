import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { findsEveryToken, resolveAddress } from "@/lib/chain";
import { placeOf, readCoinAddress } from "@/lib/coin-wallets";
import { refillSampleWallet } from "@/lib/demo-wallet";
import { isEthereumAddress } from "@/lib/networks";
import { syncWallet, takeSnapshot, type SyncResult } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { findPortfolio } from "@/lib/scope";
import { addWallet } from "@/lib/tracking";
import { logError } from "@/lib/log";

export const maxDuration = 60;

/** GET /api/wallets: the current user's wallets, with what each is worth. */
export const GET = withUser(async (user) => {
  const wallets = await prisma.wallet.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    include: {
      sample: { select: { walletId: true } },
      assets: { where: { balance: { not: "0" } }, select: { valueUsd: true } },
      portfolios: {
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, isSynced: true },
      },
    },
  });
  return NextResponse.json({
    data: wallets.map(({ assets, sample, ...w }) => ({
      id: w.id,
      address: w.address,
      ensName: w.ensName,
      label: w.label,
      isPrimary: w.isPrimary,
      portfolios: w.portfolios,
      lastSyncedAt: w.lastSyncedAt,
      syncError: w.syncError,
      // A made-up wallet has no past.
      hasHistory: !sample && (findsEveryToken() || !isEthereumAddress(w.address)),
      network: placeOf(w.address)?.name ?? null,
      tokenCount: assets.length,
      valueUsd: assets.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0),
    })),
  });
});

/**
 * POST /api/wallets: put a wallet in a portfolio. Body: { address, portfolioId, label? }
 * It is watch-only: balances are public, and following one never lets you sign in as it.
 * A wallet that is already followed joins this portfolio as well, and is still read only once.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const portfolioId = typeof body.portfolioId === "string" ? body.portfolioId : "";
  await findPortfolio(user.id, portfolioId);
  // Each one is read from its network, and a demo costs nothing to open.
  if (user.isDemo && !(await allowAttempt("demo-wallet", user.id, { max: 10 }))) {
    throw new ApiError(429, "That's a lot of wallets. Wait a minute.");
  }
  const input = typeof body.address === "string" ? body.address : "";
  const label = typeof body.label === "string" ? body.label.trim().slice(0, 40) : "";

  if (/^[xyz]pub\w{100,}$/.test(input.trim())) {
    throw new ApiError(400, "That is the key to all your addresses. Enter one Bitcoin address.");
  }
  let resolved;
  try {
    const other = readCoinAddress(input);
    resolved = other ? { address: other.address, ensName: null } : await resolveAddress(input);
  } catch (err) {
    logError("[wallets] ENS lookup failed:", err);
    throw new ApiError(502, "That name couldn't be looked up. Try the 0x address.");
  }
  if (!resolved) {
    throw new ApiError(400, "Enter an Ethereum, Bitcoin or Solana address, or an ENS name");
  }
  const { address, ensName } = resolved;

  const { id } = await addWallet(
    user.id,
    portfolioId,
    { address, ensName, label: label || null },
    user.address
  );
  if (user.isDemo) await refillSampleWallet(id, address, user.address);
  // A wallet that was already followed may not have been read while no portfolio was synced with it.
  let sync: SyncResult | null = await syncWallet(id);
  if (sync.status === "skipped") {
    sync = null;
    await takeSnapshot(user.id);
  }
  return NextResponse.json({ data: { id, address }, sync }, { status: 201 });
});
