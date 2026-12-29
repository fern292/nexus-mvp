import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { listFamous } from "@/lib/famous";

export const maxDuration = 60;

/** GET /api/famous: the well-known wallets, what they hold and their last big move. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await listFamous() }, FOR_EVERYONE)
);
