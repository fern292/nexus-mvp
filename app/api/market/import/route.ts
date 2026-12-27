import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { importCoin } from "@/lib/market";

/** POST /api/market/import: Body: { address }, a contract address on any network. */
export const POST = withUser(async (user, request: NextRequest) => {
  const { address } = await readJson(request);
  return NextResponse.json({ data: await importCoin(user, address) }, { status: 201 });
});
