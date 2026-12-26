import { NextRequest, NextResponse } from "next/server";
import { clampInt, withUser } from "@/lib/api";
import { formatAddress } from "@/lib/format";
import { prisma } from "@/lib/prisma";

/** GET /api/dashboard/activity: tokens whose balance changed most recently. */
export const GET = withUser(async (user, request: NextRequest) => {
  const assets = await prisma.asset.findMany({
    where: { wallet: { userId: user.id } },
    orderBy: { lastUpdated: "desc" },
    take: clampInt(request.nextUrl.searchParams.get("limit"), 20, 1, 50),
    select: {
      id: true,
      name: true,
      symbol: true,
      contract: true,
      balance: true,
      decimals: true,
      lastUpdated: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    activities: assets.map((a) => ({
      id: a.id,
      assetName: a.name || a.symbol || formatAddress(a.contract),
      symbol: a.symbol,
      balance: a.balance,
      decimals: a.decimals,
      action:
        a.balance === "0"
          ? "removed"
          : Math.abs(a.createdAt.getTime() - a.lastUpdated.getTime()) < 5000
            ? "added"
            : "updated",
      timestamp: a.lastUpdated,
    })),
  });
});
