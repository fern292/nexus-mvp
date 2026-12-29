import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { settleKey } from "@/lib/bitcoin-network";
import { hasSwaps } from "@/lib/auto-swaps";
import { findsEveryToken, resolveAddress } from "@/lib/chain";
import { placeOf, readCoinAddress } from "@/lib/coin-wallets";
import { refillSampleWallet } from "@/lib/demo-wallet";
import { looksLikeWalletKey, looksSecret, SECRET_MESSAGE } from "@/lib/key-text";
import { isEthereumAddress, SOLANA } from "@/lib/networks";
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
      // Only Ethereum and its networks let apps take coins by themselves.
      hasPermissions: isEthereumAddress(w.address) && (Boolean(sample) || findsEveryToken()),
      hasFees: Boolean(sample) || findsEveryToken() || !isEthereumAddress(w.address),
      hasNfts: isEthereumAddress(w.address) && (Boolean(sample) || findsEveryToken()),
      network: placeOf(w.address)?.name ?? null,
      // Only Solana pays rewards that belong to no transaction and can be read.
      addsRewards: placeOf(w.address) === SOLANA ? w.rewardsUntil !== null : null,
      writesSwaps: !sample && hasSwaps(w.address) ? w.swapsUntil !== null : null,
      tokenCount: assets.length,
      valueUsd: assets.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0),
    })),
  });
});

/**
 * POST /api/wallets: put a wallet in a portfolio. Body: { address, portfolioId, label?, isWholeWallet? }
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

  if (looksSecret(input)) throw new ApiError(400, SECRET_MESSAGE);
  // It tells more than one address does, so nobody adds it without having read that.
  if (looksLikeWalletKey(input) && body.isWholeWallet !== true) {
    throw new ApiError(400, "Confirm that you want to add a whole Bitcoin wallet");
  }
  let resolved;
  try {
    const other = readCoinAddress(input);
    resolved = other ? { address: other.address, ensName: null } : await resolveAddress(input);
    if (other && looksLikeWalletKey(other.address)) {
      const settled = await settleKey(other.address, Date.now() + 15_000).catch((err: unknown) => {
        logError("[wallets] Reading a Bitcoin wallet failed:", err);
        throw new ApiError(502, "Couldn't reach Bitcoin. Try again in a minute.");
      });
      if (!settled) {
        throw new ApiError(
          400,
          "Nothing was ever received in this wallet, so Folioheron can't tell which addresses it uses. Add it once something came in."
        );
      }
      resolved = { address: settled, ensName: null };
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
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
  if (user.isDemo && user.address) await refillSampleWallet(id, address, user.address);
  // A wallet that was already followed may not have been read while no portfolio was synced with it.
  let sync: SyncResult | null = await syncWallet(id);
  if (sync.status === "skipped") {
    sync = null;
    await takeSnapshot(user.id);
  }
  return NextResponse.json({ data: { id, address }, sync }, { status: 201 });
});
