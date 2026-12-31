import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { compareThen } from "@/lib/since-visit";
import { readMoved } from "@/lib/weekly-summary";

const HOUR_MS = 60 * 60_000;
/** After longer than this, the charts say more. */
const LONGEST_MS = 90 * 24 * HOUR_MS;
const NEWEST = 3;

/**
 * GET /api/since: what happened since someone was last here, which only their browser knows.
 * Query: at (a moment, at most 90 days ago)
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const asked = Date.parse(request.nextUrl.searchParams.get("at") ?? "");
  const now = Date.now();
  if (Number.isNaN(asked) || asked > now) throw new ApiError(400, "Say since when");
  const at = new Date(Math.max(asked, now - LONGEST_MS));
  const where = { userId: user.id, createdAt: { gte: at } };
  const newest = { orderBy: { createdAt: "desc" }, take: NEWEST } as const;
  const [coins, arrived, arrivals, noticed, notices] = await Promise.all([
    // Without old prices, the rest is still worth telling.
    readMoved(user.id, at).catch((err) => {
      logError("[since] Prices failed:", err);
      return [];
    }),
    prisma.arrival.count({ where }),
    prisma.arrival.findMany({
      where,
      ...newest,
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
    }),
    prisma.notification.count({ where }),
    prisma.notification.findMany({
      where,
      ...newest,
      select: { id: true, title: true, createdAt: true },
    }),
  ]);
  return NextResponse.json({
    data: {
      ...compareThen(coins),
      arrivals: { count: arrived, newest: arrivals },
      notices: { count: noticed, newest: notices },
    },
  });
});
