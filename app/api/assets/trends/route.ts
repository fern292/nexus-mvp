import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { fetchTrends } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

const MAX_TOKENS = 60;

/** GET /api/assets/trends: a week of prices for each token held, by contract. Query: portfolioId */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn(scope)], balance: { not: "0" } },
    orderBy: [{ valueUsd: { sort: "desc", nulls: "last" } }, { id: "asc" }],
    select: { contract: true },
  });
  const contracts = [...new Set(assets.map((a) => a.contract))].slice(0, MAX_TOKENS);
  try {
    return NextResponse.json({
      data: Object.fromEntries(await fetchTrends(contracts, user.isDemo)),
    });
  } catch (err) {
    // The lines are an extra. The table is just as right without them.
    console.error("[prices] Trends failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ data: {} });
  }
});
