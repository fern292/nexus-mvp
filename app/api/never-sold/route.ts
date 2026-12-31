import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readNeverSold } from "@/lib/read-past-trades";

/** GET /api/never-sold: what you sold, and what those coins would be worth now. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readNeverSold(user.id) })
);
