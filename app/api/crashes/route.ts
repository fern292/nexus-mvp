import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readCrashes } from "@/lib/crashes";

/** GET /api/crashes: what past crashes would do to everything you have. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readCrashes(user.id) })
);
