import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listRates } from "@/lib/exchange-rates";

/** GET /api/market/rates: how much of each currency one US dollar is now, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await listRates() }, FOR_EVERYONE)
);
