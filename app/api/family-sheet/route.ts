import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readSheet } from "@/lib/read-family-sheet";

/** GET /api/family-sheet: what you have by where it is, for a page to print. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readSheet(user.id) }));
