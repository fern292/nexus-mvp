import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findToken } from "@/lib/find-token";
import { refreshPrices } from "@/lib/portfolio";
import { readPurchase } from "@/lib/purchases";
import { findPortfolio } from "@/lib/scope";
import { addTypedToken, parseAmount } from "@/lib/tracking";

/**
 * POST /api/portfolios/[id]/tokens: add a token by hand, with no wallet involved.
 * Body: { contract, amount, boughtOn?, paid?, currency? }, with the contract as GET /api/tokens gives it.
 * The last three go together, and say when it was bought and what all of it cost.
 */
export const POST = withUser(
  async (user, request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await findPortfolio(user.id, (await params).id);
    const body = await readJson(request);
    const token = await findToken(body.contract);
    const balance = parseAmount(body.amount, token.decimals);
    const isBought = body.boughtOn || body.paid || body.paidUsd;
    const purchase = isBought ? await readPurchase({ ...body, kind: "BUY" }) : undefined;
    const asset = await addTypedToken(user.id, id, token, balance, purchase);
    await refreshPrices(user.id);
    return NextResponse.json({ data: { id: asset.id } }, { status: 201 });
  }
);
