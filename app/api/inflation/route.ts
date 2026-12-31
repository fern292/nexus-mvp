import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readInflation } from "@/lib/read-inflation";

/** GET /api/inflation: whether your coins grew faster than prices in the shops. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readInflation(user.id) })
);
