import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readTrends } from "@/lib/market-data";

/** GET /api/market/trends: the last seven days of every coin on the page, for its small line. */
export const GET = withUser(async () => NextResponse.json({ data: await readTrends() }));
