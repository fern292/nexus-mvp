import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findToken } from "@/lib/find-token";
import { refreshPrices } from "@/lib/portfolio";
import { findPortfolio } from "@/lib/scope";
import { addTypedToken, parseAmount } from "@/lib/tracking";

/**
 * POST /api/portfolios/[id]/tokens: add a token by hand, with no wallet involved.
 * Body: { contract, amount }, with the contract as GET /api/tokens gives it
 */
export const POST = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await findPortfolio(user.id, (await params).id);
    const { contract, amount } = await readJson(request);
    const token = await findToken(contract, user.isDemo);
    const asset = await addTypedToken(user.id, id, token, parseAmount(amount, token.decimals));
    await refreshPrices(user.id);
    return NextResponse.json({ data: { id: asset.id } }, { status: 201 });
  }
);
