import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readShare } from "@/lib/read-bitcoin-share";

export const maxDuration = 60;

/** GET /api/market/bitcoin-share: how large a part of the market Bitcoin was, the same for all. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readShare() }, FOR_EVERYONE)
);
