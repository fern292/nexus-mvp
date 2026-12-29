import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readTrends } from "@/lib/market-data";

/** GET /api/market/trends: the last seven days of every coin on the page, for its small line. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readTrends() }, FOR_EVERYONE)
);
