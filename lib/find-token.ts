import { ApiError } from "@/lib/api";
import { lookUpToken } from "@/lib/token-search";
import type { Token } from "@/lib/tokens";

/** The token someone picked from the search, by its contract. Says so when it can't be found. */
export async function findToken(key: unknown, isDemo: boolean): Promise<Token> {
  let token;
  try {
    token = await lookUpToken(typeof key === "string" ? key : "", isDemo);
  } catch (err) {
    console.error("[tokens] Lookup failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "Ethereum couldn't be reached to look that token up. Try again.");
  }
  if (!token) throw new ApiError(400, "Pick a token from the search");
  return token;
}
