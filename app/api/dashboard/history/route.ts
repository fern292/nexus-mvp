import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { readScope } from "@/lib/scope";
import { readValueHistory } from "@/lib/value-history";

/**
 * GET /api/dashboard/history?range=1M: what was recorded, and which ranges have enough of it.
 * Query: range (1D, 1W, 1M, 1Y), portfolioId
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const { portfolioId = null } = await readScope(user.id, params);
  const history = await readValueHistory(
    (since, take) =>
      prisma.portfolioSnapshot.findMany({
        where: { userId: user.id, portfolioId, ...(since && { createdAt: { gt: since } }) },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true, totalUsd: true },
        take,
      }),
    params.get("range")
  );
  return NextResponse.json(history);
});
