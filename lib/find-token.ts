import { ApiError } from "@/lib/api";
import { lookUpToken } from "@/lib/token-search";
import type { Token } from "@/lib/tokens";
import { logError } from "@/lib/log";

/** The token someone picked from the search, by its contract. Says so when it can't be found. */
export async function findToken(key: unknown): Promise<Token> {
  let token;
  try {
    token = await lookUpToken(typeof key === "string" ? key : "");
  } catch (err) {
    logError("[tokens] Lookup failed:", err);
    throw new ApiError(502, "Ethereum couldn't be reached to look that token up. Try again.");
  }
  if (!token) throw new ApiError(400, "Pick a token from the search");
  return token;
}
