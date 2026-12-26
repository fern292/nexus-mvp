import { NextRequest, NextResponse } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { fetchPrices, type PriceMap } from "@/lib/prices";
import { searchTokens } from "@/lib/token-search";

/** GET /api/tokens?q=: find a token by symbol, name or contract address, with its price. */
export const GET = withUser(async (user, request: NextRequest) => {
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  let tokens;
  try {
    tokens = await searchTokens(query, user.isDemo);
  } catch (err) {
    console.error("[tokens] Search failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "Ethereum couldn't be reached to look that address up. Try again.");
  }

  let prices: PriceMap = new Map();
  try {
    if (tokens.length > 0) {
      prices = await fetchPrices(
        tokens.map((t) => t.contract),
        user.isDemo
      );
    }
  } catch (err) {
    console.error("[tokens] Prices failed:", err instanceof Error ? err.message : err);
  }
  return NextResponse.json({
    data: tokens.map((t) => ({ ...t, priceUsd: prices.get(t.contract)?.usd ?? null })),
  });
});
