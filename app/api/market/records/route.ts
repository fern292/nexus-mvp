import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listRecords } from "@/lib/records";

/** GET /api/market/records: the largest coins and the most each ever cost, the same for everyone. */
export const GET = withVisitor(async () => NextResponse.json(await listRecords(), FOR_EVERYONE));
