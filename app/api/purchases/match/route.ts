import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { countMissing } from "@/lib/purchases";

/**
 * POST /api/purchases/match: put the coins that purchases and sales leave beyond what you have in
 * a portfolio kept by hand. Body: { contract, portfolioId }
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const { contract, portfolioId } = await readJson(request);
  await countMissing(user.id, String(contract), portfolioId);
  return NextResponse.json({ success: true });
});
