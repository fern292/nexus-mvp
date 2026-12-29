import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { checkForArrivals } from "@/lib/arrivals";
import { isEthereumAddress, UNTOLD_IDS } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { walletsIn } from "@/lib/scope";
import { logError } from "@/lib/log";

export const maxDuration = 60;

/**
 * GET /api/arrivals: coins that came into a synced wallet since a moment, newest first. An open
 * page asks this once a minute, with the `since` that its first answer gave. It can ask less often
 * when it hears about its wallets, unless `mustLook`. Query: since
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const asked = new Date(request.nextUrl.searchParams.get("since") ?? NaN);
  const since = Number.isNaN(asked.getTime()) ? new Date() : asked;
  await checkForArrivals(user.id).catch((err) =>
    // The next look is a minute away, and the pages show sync errors themselves.
    logError("[arrivals]", err)
  );
  const arrivals = await prisma.arrival.findMany({
    where: { userId: user.id, createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      contract: true,
      symbol: true,
      name: true,
      decimals: true,
      amount: true,
      valueUsd: true,
      wallet: { select: { address: true, label: true, ensName: true } },
    },
  });
  // Those have to be looked at, also when Alchemy tells about the others.
  const wallets = await prisma.wallet.findMany({
    where: walletsIn({ userId: user.id }),
    select: {
      address: true,
      assets: { where: { chainId: { in: UNTOLD_IDS } }, take: 1, select: { id: true } },
    },
  });
  const mustLook = wallets.some((w) => !isEthereumAddress(w.address) || w.assets.length > 0);
  return NextResponse.json({ since, data: arrivals, mustLook });
});
