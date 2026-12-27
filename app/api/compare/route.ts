import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { compareWithBitcoin } from "@/lib/compare-portfolio";

/** GET /api/compare: how your purchases did next to the same dollars in Bitcoin. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await compareWithBitcoin(user.id) })
);
