import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { expectedHost } from "@/lib/auth";
import type { JoinOffer } from "@/lib/client-api";
import { wantNews } from "@/lib/newsletter";
import { allowAttempt } from "@/lib/rate-limit";
import { addWayIn, removeWayIn } from "@/lib/sign-in-ways";

/**
 * PUT /api/account/ways: add a way to sign in. Body: { email, code, news } or { message, signature }.
 * Answers { status: "taken", offer } when it opens another account, which can then be joined to this one.
 */
export const PUT = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("way-in", user.id))) {
    throw new ApiError(429, "That's a lot of tries. Wait a minute.");
  }
  const { email, code, news, message, signature } = await readJson(request);
  let offer: JoinOffer | null;
  if (typeof message === "string" && typeof signature === "string") {
    const host = expectedHost({ host: request.headers.get("host") ?? undefined });
    offer = await addWayIn(user, { kind: "wallet", message, signature, host });
  } else {
    offer = await addWayIn(user, { kind: "email", email, code }, news === true);
    if (!offer && news === true) await wantNews(user.id, true);
  }
  return NextResponse.json(offer ? { status: "taken", offer } : { status: "added" });
});

/** DELETE /api/account/ways: remove one. Body: { kind: "email" | "wallet" } */
export const DELETE = withUser(async (user, request: NextRequest) => {
  await removeWayIn(user, (await readJson(request)).kind);
  return NextResponse.json({ status: "removed" });
});
