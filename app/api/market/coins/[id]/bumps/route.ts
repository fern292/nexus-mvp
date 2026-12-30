import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { findCoin } from "@/lib/market";
import { readBumps } from "@/lib/past-price";

/** GET /api/market/coins/:id/bumps: how much a coin moved from day to day in a year, next to Bitcoin. */
export const GET = withVisitor(
  async (userId, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(userId, (await params).id);
    return NextResponse.json({ data: await readBumps(coin) });
  }
);
