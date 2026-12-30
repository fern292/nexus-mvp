import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readMonths } from "@/lib/read-months";

/** GET /api/market/months: how each month went for Bitcoin, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readMonths() }, FOR_EVERYONE)
);
