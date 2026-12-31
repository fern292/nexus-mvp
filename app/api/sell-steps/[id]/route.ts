import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { readSellPlan } from "@/lib/sell-steps";

type Context = { params: Promise<{ id: string }> };

/** DELETE /api/sell-steps/:id: take a step out of your plan. */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  const { id } = await params;
  await prisma.sellStep.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ data: await readSellPlan(user.id) });
});
