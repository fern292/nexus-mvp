import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { readScope } from "@/lib/scope";
import { readShare, share, stopSharing } from "@/lib/shared";

/** GET /api/shares?portfolioId=: the link for a portfolio, or for all of them. Null when it's off. */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  return NextResponse.json({ data: await readShare(scope) });
});

/** PUT /api/shares?portfolioId=: Body: { showsGain }. Turns it on, or changes what it shows. */
export const PUT = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  const { showsGain } = await readJson(request);
  if (typeof showsGain !== "boolean") throw new ApiError(400, "Say whether it shows the gain");
  return NextResponse.json({ data: await share(scope, showsGain) });
});

/** DELETE /api/shares?portfolioId=: the link shows nothing anymore, for good. */
export const DELETE = withUser(async (user, request: NextRequest) => {
  await stopSharing(await readScope(user.id, request.nextUrl.searchParams));
  return NextResponse.json({ success: true });
});
