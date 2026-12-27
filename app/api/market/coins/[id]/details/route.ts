import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readDetails } from "@/lib/coin-details";
import { findCoin } from "@/lib/market";

/** GET /api/market/coins/:id/details: what a coin is. Null when that can't be read now. */
export const GET = withUser(
  async (user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await findCoin(user.id, (await params).id);
    return NextResponse.json({ data: id && (await readDetails(id)) });
  }
);
