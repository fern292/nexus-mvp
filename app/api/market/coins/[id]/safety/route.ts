import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { readSafety } from "@/lib/coin-safety";
import { findCoin } from "@/lib/market";

/** GET /api/market/coins/:id/safety: signs that a coin could be a scam. */
export const GET = withVisitor(
  async (userId, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(userId, (await params).id);
    return NextResponse.json({ data: await readSafety(coin) });
  }
);
