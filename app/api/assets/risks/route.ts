import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { findDangers } from "@/lib/coin-safety";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

/** GET /api/assets/risks: the coins held that show signs of a scam. Query: portfolioId */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn(scope)], balance: { not: "0" } },
    // The ones without a price are the most suspicious, so they are looked at first.
    orderBy: [{ valueUsd: { sort: "desc", nulls: "first" } }, { id: "asc" }],
    select: { contract: true },
  });
  return NextResponse.json({
    data: await findDangers([...new Set(assets.map((a) => a.contract))]),
  });
});
