import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readStaking } from "@/lib/read-staking";

/** GET /api/market/staking: what staking earns on large coins, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readStaking() }, FOR_EVERYONE)
);
