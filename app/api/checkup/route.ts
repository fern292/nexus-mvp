import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readCheckup } from "@/lib/checkup";

/** GET /api/checkup: what stands out about everything you have. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readCheckup(user.id) })
);
