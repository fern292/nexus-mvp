import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { readKept, setKeeper } from "@/lib/read-kept";

/** GET /api/where-kept: your wallets and portfolios, and who has the keys of each. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readKept(user.id) }));

/** PUT /api/where-kept: say so for one. Body: { id, keeper }, with null for not saying. */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { id, keeper } = await readJson(request);
  await setKeeper(user.id, id, keeper);
  return NextResponse.json({ data: await readKept(user.id) });
});
