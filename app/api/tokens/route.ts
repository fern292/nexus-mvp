import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { getPrices, type PriceMap } from "@/lib/prices";
import { allowAttempt } from "@/lib/rate-limit";
import { searchTokens } from "@/lib/token-search";
import { logError } from "@/lib/log";

/** GET /api/tokens?q=: find a token by symbol, name or contract address, with its price. */
export const GET = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("token-search", user.id, { max: 120 }))) {
    throw new ApiError(429, "That's a lot of searching. Wait a minute.");
  }
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  let tokens;
  try {
    tokens = await searchTokens(query);
  } catch (err) {
    logError("[tokens] Search failed:", err);
    throw new ApiError(502, "Ethereum couldn't be reached to look that address up. Try again.");
  }

  let prices: PriceMap = new Map();
  try {
    if (tokens.length > 0) {
      prices = await getPrices(tokens.map((t) => t.contract));
    }
  } catch (err) {
    logError("[tokens] Prices failed:", err);
  }
  return NextResponse.json({
    data: tokens.map((t) => ({ ...t, priceUsd: prices.get(t.contract)?.usd ?? null })),
  });
});
