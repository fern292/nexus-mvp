import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { DAY_MS, isRange, offeredRanges, RANGES, thinOut } from "@/lib/history";
import { prisma } from "@/lib/prisma";
import { readScope } from "@/lib/scope";

/**
 * GET /api/dashboard/history?range=1M: what was recorded, and which ranges have enough of it.
 * Without a range, or with one that has too little behind it, the longest one that has. Query:
 * range (1D, 1W, 1M, 1Y), portfolioId
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const { portfolioId = null } = await readScope(user.id, params);
  const where = { userId: user.id, portfolioId };

  const first = await prisma.portfolioSnapshot.findFirst({
    where,
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });
  const ranges = offeredRanges(first?.createdAt ?? null);
  const asked = params.get("range");
  const fallback = ranges.includes("1M") ? "1M" : ranges[ranges.length - 1];
  const range = isRange(asked) && ranges.includes(asked) ? asked : fallback;

  // An hour of slack, so that yesterday's point at this time is still the start of "1D".
  const since = new Date(Date.now() - RANGES[range] * DAY_MS - 60 * 60 * 1000);
  const snapshots = await prisma.portfolioSnapshot.findMany({
    where: { ...where, createdAt: { gt: since } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true, totalUsd: true },
  });
  return NextResponse.json({
    range,
    ranges,
    /** When recording started, if that is after the start of this range. */
    recordedSince: first && first.createdAt > since ? first.createdAt : null,
    points: thinOut(snapshots, range).map((s) => ({
      at: s.createdAt,
      totalUsd: Number(s.totalUsd),
    })),
  });
});
