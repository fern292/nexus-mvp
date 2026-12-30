import { NextRequest, NextResponse } from "next/server";
import { readJson, withVisitor } from "@/lib/api";
import { openShare } from "@/lib/shared";

/**
 * POST /api/shared: Body: { key }. What the link with that key shows, for anyone who has it. The key
 * isn't in the address, as addresses end up in logs.
 */
export const POST = withVisitor(async (_userId, request: NextRequest) => {
  const { key } = await readJson(request);
  return NextResponse.json(
    { data: await openShare(key) },
    { headers: { "Cache-Control": "no-store" } }
  );
});
