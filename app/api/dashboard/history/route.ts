import { NextRequest, NextResponse } from "next/server";
import { clampInt, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { readScope } from "@/lib/scope";

/** GET /api/dashboard/history?days=30: value over time. Query: portfolioId */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const { portfolioId = null } = await readScope(user.id, params);
  const days = clampInt(params.get("days"), 30, 1, 365);
  const snapshots = await prisma.portfolioSnapshot.findMany({
    where: {
      userId: user.id,
      portfolioId,
      createdAt: { gt: new Date(Date.now() - (days + 1) * 86_400_000) },
    },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true, totalUsd: true },
  });
  return NextResponse.json({
    points: snapshots.map((s) => ({ at: s.createdAt, totalUsd: Number(s.totalUsd) })),
  });
});
