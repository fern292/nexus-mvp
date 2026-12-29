import { NextRequest, NextResponse } from "next/server";
import { withVisitor } from "@/lib/api";
import { readDetails } from "@/lib/coin-details";
import { findCoin } from "@/lib/market";

/** GET /api/market/coins/:id/details: what a coin is. Null when that can't be read now. */
export const GET = withVisitor(
  async (userId, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await findCoin(userId, (await params).id);
    return NextResponse.json({ data: id && (await readDetails(id)) });
  }
);
