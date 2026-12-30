import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listMoves } from "@/lib/famous";

/** GET /api/famous/moves?from=10000000: the latest big moves of all famous wallets together. */
export const GET = withVisitor(async (_visitor, request) => {
  const from = new URL(request.url).searchParams.get("from");
  return NextResponse.json({ data: await listMoves(from ?? undefined) }, FOR_EVERYONE);
});
