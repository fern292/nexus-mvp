import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listSupplies } from "@/lib/supplies";

/** GET /api/market/supplies: how many of the largest coins are still to come, the same for everyone. */
export const GET = withVisitor(async () => NextResponse.json(await listSupplies(), FOR_EVERYONE));
