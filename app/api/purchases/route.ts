import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findCoin } from "@/lib/market";
import { addPurchase } from "@/lib/purchases";

/**
 * POST /api/purchases: write down that you bought or sold a coin.
 * Body: { contract, boughtOn: "2026-03-14", amount, paidUsd, kind? },
 * with paidUsd for all of it, and kind "SELL" for a sale
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const { contract } = await findCoin(user.id, String(body.contract));
  return NextResponse.json({ data: await addPurchase(user.id, contract, body) }, { status: 201 });
});
