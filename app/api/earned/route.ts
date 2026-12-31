import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readEarned } from "@/lib/read-past-trades";

/** GET /api/earned: your rewards and staking by month, year and coin. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readEarned(user.id) }));
