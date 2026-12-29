import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { expectedHost } from "@/lib/auth";
import { wantNews } from "@/lib/newsletter";
import { allowAttempt } from "@/lib/rate-limit";
import { addWayIn, removeWayIn } from "@/lib/sign-in-ways";

/** PUT /api/account/ways: add a way to sign in. Body: { email, code, news } or { message, signature } */
export const PUT = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("way-in", user.id))) {
    throw new ApiError(429, "That's a lot of tries. Wait a minute.");
  }
  const { email, code, news, message, signature } = await readJson(request);
  if (typeof message === "string" && typeof signature === "string") {
    const host = expectedHost({ host: request.headers.get("host") ?? undefined });
    await addWayIn(user, { kind: "wallet", message, signature, host });
  } else {
    await addWayIn(user, { kind: "email", email, code });
    if (news === true) await wantNews(user.id, true);
  }
  return NextResponse.json({ status: "added" });
});

/** DELETE /api/account/ways: remove one. Body: { kind: "email" | "wallet" } */
export const DELETE = withUser(async (user, request: NextRequest) => {
  await removeWayIn(user, (await readJson(request)).kind);
  return NextResponse.json({ status: "removed" });
});
