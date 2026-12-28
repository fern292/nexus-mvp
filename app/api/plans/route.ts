import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { addPlan, listPlans } from "@/lib/plans";

/** GET /api/plans: the reminders to buy something regularly, the next one first. */
export const GET = withUser(async (user) => NextResponse.json({ data: await listPlans(user.id) }));

/** POST /api/plans: be reminded. Body: { contract, usd, every, startsAt } */
export const POST = withUser(async (user, request: NextRequest) => {
  await addPlan(user.id, await readJson(request));
  return NextResponse.json({ data: await listPlans(user.id) }, { status: 201 });
});
