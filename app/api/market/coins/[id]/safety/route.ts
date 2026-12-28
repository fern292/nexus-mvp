import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readSafety } from "@/lib/coin-safety";
import { findCoin } from "@/lib/market";

/** GET /api/market/coins/:id/safety: signs that a coin could be a scam. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const coin = await findCoin(user.id, (await params).id);
    return NextResponse.json({ data: await readSafety(coin) });
  }
);
