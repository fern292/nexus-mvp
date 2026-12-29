import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listMarket } from "@/lib/market";

/** GET /api/market: the thousand largest coins, the same for everyone. */
export const GET = withVisitor(async () => NextResponse.json(await listMarket(), FOR_EVERYONE));
