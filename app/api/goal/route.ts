import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { parseGoal, readGoal, saveGoal } from "@/lib/goal";

/** GET /api/goal: what someone wants all their coins to be worth, and what they are worth now. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readGoal(user.id) }));

/** PUT /api/goal: set it. Body: { usd, by }, where `by` is a day or null. */
export const PUT = withUser(async (user, request: NextRequest) =>
  NextResponse.json({ data: await saveGoal(user.id, parseGoal(await readJson(request))) })
);

/** DELETE /api/goal: go without one. */
export const DELETE = withUser(async (user) =>
  NextResponse.json({ data: await saveGoal(user.id, null) })
);
