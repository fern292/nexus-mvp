import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readName } from "@/lib/chain";
import { logError } from "@/lib/log";

/**
 * GET /api/ens: the name of the wallet someone signed in with, if it has one. Asked for here, so
 * that nobody else sees a visitor's own connection and their wallet together.
 */
export const GET = withUser(async ({ address, isDemo }) => {
  const name =
    isDemo || !address
      ? null
      : await readName(address).catch((err) => {
          logError("[ens] Failed:", err);
          return null;
        });
  return NextResponse.json({ data: { name } });
});
