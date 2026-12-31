import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { changeLoan, listLoans } from "@/lib/loan-watch";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

/** PUT /api/loans/:id: change it. Body: { coins, amount, limit, warnAt } */
export const PUT = withUser(async (user, request: NextRequest, { params }: Context) => {
  await changeLoan(user.id, (await params).id, await readJson(request));
  return NextResponse.json({ data: await listLoans(user.id) });
});

/** DELETE /api/loans/:id: stop watching it. */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  await prisma.watchedLoan.deleteMany({ where: { id: (await params).id, userId: user.id } });
  return NextResponse.json({ data: await listLoans(user.id) });
});
