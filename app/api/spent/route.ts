import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readSpent } from "@/lib/read-spent";

/** GET /api/spent: what you paid with coins or gave away, and what it would be worth now. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readSpent(user.id) }));
