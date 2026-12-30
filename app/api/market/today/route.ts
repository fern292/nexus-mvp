import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readToday } from "@/lib/today";

/** GET /api/market/today: what the last 24 hours brought, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readToday() }, FOR_EVERYONE)
);
