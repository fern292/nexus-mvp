import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { takeSnapshot } from "@/lib/portfolio";
import { removeWallet } from "@/lib/tracking";

/**
 * DELETE /api/wallets/[id]: stop following a wallet. With ?portfolioId= it only leaves that
 * portfolio, unless it is in no other one.
 */
export const DELETE = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const portfolioId = request.nextUrl.searchParams.get("portfolioId") ?? undefined;
    await removeWallet(user.id, (await params).id, portfolioId);
    await takeSnapshot(user.id);
    return NextResponse.json({ success: true });
  }
);
