import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { addSellStep, readSellPlan } from "@/lib/sell-steps";

/** GET /api/sell-steps: the prices at which you want to sell some, and what you have. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await readSellPlan(user.id) })
);

/** POST /api/sell-steps: add one. Body: { contract, price, amount }, in dollars and coins */
export const POST = withUser(async (user, request: NextRequest) => {
  await addSellStep(user.id, await readJson(request));
  return NextResponse.json({ data: await readSellPlan(user.id) }, { status: 201 });
});
