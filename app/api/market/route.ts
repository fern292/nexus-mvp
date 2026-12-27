import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { listMarket } from "@/lib/market";

/** GET /api/market: the thousand largest coins, the same for everyone. */
export const GET = withUser(async () => NextResponse.json(await listMarket()));
