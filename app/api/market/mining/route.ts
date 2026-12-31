import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readMining } from "@/lib/read-bitcoin";

/** GET /api/market/mining: how hard mining is, what a block brings and what a bitcoin costs. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readMining() }, FOR_EVERYONE)
);
