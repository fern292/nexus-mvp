import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { checkForArrivals } from "@/lib/arrivals";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;

/**
 * GET /api/arrivals: coins that came into a synced wallet since a moment, newest first. An open
 * page asks this twice a minute, with the `since` that its first answer gave. Query: since
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const asked = new Date(request.nextUrl.searchParams.get("since") ?? NaN);
  const since = Number.isNaN(asked.getTime()) ? new Date() : asked;
  await checkForArrivals(user.id).catch((err) =>
    // The next look is half a minute away, and the pages show sync errors themselves.
    console.error("[arrivals]", err instanceof Error ? err.message : err)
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
  return NextResponse.json({ since, data: arrivals });
});
