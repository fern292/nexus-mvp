import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { resolveAddress } from "@/lib/chain";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;

const MAX_WALLETS = 10;

/** GET /api/wallets: the current user's wallets, with what each is worth. */
export const GET = withUser(async (user) => {
  const wallets = await prisma.wallet.findMany({
    where: { userId: user.id },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    include: { assets: { where: { balance: { not: "0" } }, select: { valueUsd: true } } },
  });
  return NextResponse.json({
    data: wallets.map(({ assets, ...w }) => ({
      id: w.id,
      address: w.address,
      ensName: w.ensName,
      label: w.label,
      isPrimary: w.isPrimary,
      lastSyncedAt: w.lastSyncedAt,
      syncError: w.syncError,
      tokenCount: assets.length,
      valueUsd: assets.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0),
    })),
  });
});

/**
 * POST /api/wallets: follow another wallet. Body: { address, label? }
 * It is watch-only: balances are public, and following one never lets you sign in as it.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  if (user.isDemo) throw new ApiError(403, "Sign in with your own wallet to add more");

  const body = await readJson(request);
  const input = typeof body.address === "string" ? body.address : "";
  const label = typeof body.label === "string" ? body.label.trim().slice(0, 40) : "";

  let resolved;
  try {
    resolved = await resolveAddress(input);
  } catch (err) {
    console.error("[wallets] ENS lookup failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "That name couldn't be looked up. Try the 0x address.");
  }
  if (!resolved) throw new ApiError(400, "Enter an Ethereum address (0x...) or an ENS name");
  const { address, ensName } = resolved;

  const existing = await prisma.wallet.findMany({
    where: { userId: user.id },
    select: { address: true },
  });
  if (existing.some((w) => w.address === address)) {
    throw new ApiError(409, "You already have that wallet");
  }
  if (existing.length >= MAX_WALLETS) {
    throw new ApiError(400, `You can follow up to ${MAX_WALLETS} wallets`);
  }

  const wallet = await prisma.wallet.create({
    data: { userId: user.id, address, ensName, label: label || null },
  });
  const sync = await syncWallet(wallet.id);
  return NextResponse.json({ data: { id: wallet.id, address }, sync }, { status: 201 });
});
