import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { getTrends } from "@/lib/prices";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";
import { logError } from "@/lib/log";

const MAX_TOKENS = 60;

/** GET /api/assets/trends: a week of prices for each token held, by contract. Query: portfolioId */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  const assets = await prisma.asset.findMany({
    where: {
      AND: [assetsIn(scope), { OR: [{ valueUsd: null }, { valueUsd: { gte: 0 } }] }],
      balance: { not: "0" },
    },
    orderBy: [{ valueUsd: { sort: "desc", nulls: "last" } }, { id: "asc" }],
    select: { contract: true },
  });
  const contracts = [...new Set(assets.map((a) => a.contract))].slice(0, MAX_TOKENS);
  try {
    return NextResponse.json({
      data: Object.fromEntries(await getTrends(contracts)),
    });
  } catch (err) {
    // The lines are an extra. The table is just as right without them.
    logError("[prices] Trends failed:", err);
    return NextResponse.json({ data: {} });
  }
});
