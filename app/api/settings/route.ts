import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { feedbackFor, isOwner } from "@/lib/feedback";
import { wantNews } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

/** GET /api/settings: what the settings page shows beyond this device's own choices. */
export const GET = withUser(async (user) => {
  const known = await prisma.user.findUnique({
    where: { id: user.id },
    select: { newsSince: true },
  });
  return NextResponse.json({
    wantsNews: Boolean(known?.newsSince),
    feedback: await feedbackFor(user),
    problems: isOwner(user) ? { count: await prisma.problem.count() } : null,
  });
});

/** PUT /api/settings: get the newsletter or not. Body: { wantsNews } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { wantsNews } = await readJson(request);
  if (typeof wantsNews !== "boolean") throw new ApiError(400, "Say yes or no");
  if (user.isDemo) throw new ApiError(403, "Not in the demo. It is deleted after a day.");
  await wantNews(user.id, wantsNews);
  return NextResponse.json({ status: "saved" });
});
