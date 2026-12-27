import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { parseZone, sendSummary } from "@/lib/weekly-summary";

/** GET /api/summary: whether the weekly summary is on. */
export const GET = withUser(async (user) => {
  const { summaryZone } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { summaryZone: true },
  });
  return NextResponse.json({ data: { isOn: summaryZone !== null } });
});

/** PUT /api/summary: switch it on or off. Body: { zone: "America/New_York" }, or null for off. */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { zone } = await readJson(request);
  const summaryZone = zone === null ? null : parseZone(zone);
  await prisma.user.update({ where: { id: user.id }, data: { summaryZone } });
  return NextResponse.json({ data: { isOn: summaryZone !== null } });
});

/** POST /api/summary: send one right now, to see what it is like. */
export const POST = withUser(async (user) => {
  if (!(await allowAttempt("summary", user.id, { max: 3 }))) {
    throw new ApiError(429, "That's a lot of summaries. Wait a minute.");
  }
  let isSent;
  try {
    isSent = await sendSummary(user.id);
  } catch (err) {
    console.error("[summary] Failed:", err instanceof Error ? err.message : err);
    throw new ApiError(502, "Last week's prices can't be read just now. Try again in a minute.");
  }
  if (!isSent) throw new ApiError(409, "Add some coins first, so there is something to tell");
  return NextResponse.json({ data: { status: "sent" } }, { status: 201 });
});
