import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readHalving } from "@/lib/read-halving";

/** GET /api/market/halving: the next Bitcoin halving and the earlier ones, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readHalving() }, FOR_EVERYONE)
);
