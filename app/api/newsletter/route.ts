import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { requireOwner } from "@/lib/feedback";
import { newsletterOverview, sendTest, sendToAll } from "@/lib/newsletter";

/** GET /api/newsletter: how many want news, and what was sent. For the owner only. */
export const GET = withUser(async (user) => {
  requireOwner(user);
  return NextResponse.json(await newsletterOverview());
});

/** POST /api/newsletter: send one. Body: { subject, body, toAll }. Without toAll, only to the owner. */
export const POST = withUser(async (user, request: NextRequest) => {
  requireOwner(user);
  const letter = await readJson(request);
  if (letter.toAll === true) await sendToAll(letter);
  else await sendTest(user, letter);
  return NextResponse.json({ status: "sent" });
});
