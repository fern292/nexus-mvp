import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { changePurchase, removePurchase } from "@/lib/purchases";

type Context = { params: Promise<{ id: string }> };

/** PUT /api/purchases/[id]: Body: { boughtOn, amount, paid, currency?, kind? } */
export const PUT = withUser(async (user, request: NextRequest, { params }: Context) => {
  await changePurchase(user.id, (await params).id, await readJson(request));
  return NextResponse.json({ success: true });
});

/** DELETE /api/purchases/[id] */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  await removePurchase(user.id, (await params).id);
  return NextResponse.json({ success: true });
});
