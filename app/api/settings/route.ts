import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { feedbackFor, isOwner } from "@/lib/feedback";
import { prisma } from "@/lib/prisma";

/** GET /api/settings: what the settings page shows beyond this device's own choices. */
export const GET = withUser(async (user) =>
  NextResponse.json({
    feedback: await feedbackFor(user),
    problems: isOwner(user) ? { count: await prisma.problem.count() } : null,
  })
);
