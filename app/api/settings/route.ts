import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { feedbackFor, isOwner } from "@/lib/feedback";
import { wantAlertEmails } from "@/lib/alert-emails";
import { getLanguage } from "@/lib/language-server";
import { wantNews } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

/** GET /api/settings: what the settings page shows beyond this device's own choices. */
export const GET = withUser(async (user) => {
  const known = await prisma.user.findUnique({
    where: { id: user.id },
    select: { newsSince: true, alertEmails: true },
  });
  return NextResponse.json({
    wantsNews: Boolean(known?.newsSince),
    alertEmails: Boolean(known?.alertEmails),
    feedback: await feedbackFor(user),
    problems: isOwner(user) ? { count: await prisma.problem.count() } : null,
  });
});

/** PUT /api/settings: get the newsletter or alerts by email, or not. Body: { wantsNews } or { alertEmails } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { wantsNews, alertEmails } = await readJson(request);
  const wants = wantsNews ?? alertEmails;
  if (typeof wants !== "boolean") throw new ApiError(400, "Say yes or no");
  if (user.isDemo) throw new ApiError(403, "Add your email address to keep this demo first.");
  if (wantsNews === undefined) await wantAlertEmails(user.id, wants, await getLanguage());
  else await wantNews(user.id, wants);
  return NextResponse.json({ status: "saved" });
});
