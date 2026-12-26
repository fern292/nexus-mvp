import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { refreshPrices } from "@/lib/portfolio";
import { findPortfolio } from "@/lib/scope";
import { lookUpToken } from "@/lib/token-search";
import type { Token } from "@/lib/tokens";
import { addTypedToken, parseAmount } from "@/lib/tracking";

async function lookUp(key: string, isDemo: boolean): Promise<Token> {
  let token;
  try {
    token = await lookUpToken(key, isDemo);
  } catch (err) {
    console.error("[tokens] Lookup failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "Ethereum couldn't be reached to look that token up. Try again.");
  }
  if (!token) throw new ApiError(400, "Pick a token from the search");
  return token;
}

/**
 * POST /api/portfolios/[id]/tokens: add a token by hand, with no wallet involved.
 * Body: { contract, amount }, with the contract as GET /api/tokens gives it
 */
export const POST = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await findPortfolio(user.id, (await params).id);
    const { contract, amount } = await readJson(request);
    const token = await lookUp(typeof contract === "string" ? contract : "", user.isDemo);
    const asset = await addTypedToken(user.id, id, token, parseAmount(amount, token.decimals));
    await refreshPrices(user.id);
    return NextResponse.json({ data: { id: asset.id } }, { status: 201 });
  }
);
