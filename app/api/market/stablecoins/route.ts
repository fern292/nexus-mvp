import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listStablecoins } from "@/lib/stablecoins";

/** GET /api/market/stablecoins: the coins meant to be worth a dollar, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json(await listStablecoins(), FOR_EVERYONE)
);
