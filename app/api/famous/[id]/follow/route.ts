import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { followFamous, unfollowFamous } from "@/lib/famous";

type Context = { params: Promise<{ id: string }> };

/** PUT /api/famous/:id/follow: hear about its big moves. Body: { minUsd }. */
export const PUT = withUser(async ({ id }, request: NextRequest, { params }: Context) => {
  await followFamous(id, (await params).id, (await readJson(request)).minUsd);
  return NextResponse.json({ status: "following" });
});

/** DELETE /api/famous/:id/follow: no more. */
export const DELETE = withUser(async ({ id }, _request: NextRequest, { params }: Context) => {
  await unfollowFamous(id, (await params).id);
  return NextResponse.json({ status: "stopped" });
});
