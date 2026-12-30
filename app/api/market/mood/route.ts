import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readMood } from "@/lib/read-mood";

export const maxDuration = 60;

/** GET /api/market/mood: how fearful or greedy the market looks, the same for everyone. */
export const GET = withVisitor(async () =>
  NextResponse.json({ data: await readMood() }, FOR_EVERYONE)
);
