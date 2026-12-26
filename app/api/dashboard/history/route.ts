import { NextRequest, NextResponse } from "next/server";
import { clampInt, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/** GET /api/dashboard/history?days=30: the portfolio's value over time. */
export const GET = withUser(async (user, request: NextRequest) => {
  const days = clampInt(request.nextUrl.searchParams.get("days"), 30, 1, 365);
  const snapshots = await prisma.portfolioSnapshot.findMany({
    where: { userId: user.id, createdAt: { gt: new Date(Date.now() - (days + 1) * 86_400_000) } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true, totalUsd: true },
  });
  return NextResponse.json({
    points: snapshots.map((s) => ({ at: s.createdAt, totalUsd: Number(s.totalUsd) })),
  });
});
