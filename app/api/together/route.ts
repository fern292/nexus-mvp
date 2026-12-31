import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readTogether } from "@/lib/read-together";

/** GET /api/together: how alike the prices of your largest coins moved, day by day. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readTogether(user.id) })
);
