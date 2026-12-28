import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { listPlans } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

/** DELETE /api/plans/:id: stop a reminder. */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  const { id } = await params;
  await prisma.buyingPlan.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ data: await listPlans(user.id) });
});
