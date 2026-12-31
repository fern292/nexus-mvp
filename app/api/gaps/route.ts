import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readGaps } from "@/lib/read-gaps";

/** GET /api/gaps: what is missing in your records, or doesn't add up. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readGaps(user.id) }));
