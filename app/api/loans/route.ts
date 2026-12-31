import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { addLoan, listLoans } from "@/lib/loan-watch";

/** GET /api/loans: your loans against coins, and what those cost now. */
export const GET = withUser(async (user) => NextResponse.json({ data: await listLoans(user.id) }));

/** POST /api/loans: watch one. Body: { contract, coins, amount, limit, warnAt } */
export const POST = withUser(async (user, request: NextRequest) => {
  await addLoan(user.id, await readJson(request));
  return NextResponse.json({ data: await listLoans(user.id) }, { status: 201 });
});
