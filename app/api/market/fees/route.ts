import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listFees } from "@/lib/network-fees";

/** GET /api/market/fees: what sending costs on each network right now, the same for everyone. */
export const GET = withVisitor(async () => NextResponse.json(await listFees(), FOR_EVERYONE));
