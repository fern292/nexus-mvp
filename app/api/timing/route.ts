import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readTiming } from "@/lib/read-timing";

/** GET /api/timing: your purchases next to the lowest and highest price of their year. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readTiming(user.id) }));
