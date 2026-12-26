import { NextRequest, NextResponse } from "next/server";
import { ApiError, clampInt, readJson, withUser } from "@/lib/api";
import { requireOwner, saveFeedback } from "@/lib/feedback";
import { prisma } from "@/lib/prisma";
import { clientIp } from "@/lib/rate-limit";

const PER_PAGE = 50;

/** GET /api/feedback: what visitors wrote, newest first. For the owner only. Query: page */
export const GET = withUser(async (user, request: NextRequest) => {
  requireOwner(user);
  const page = clampInt(request.nextUrl.searchParams.get("page"), 1, 1, 10_000);
  const [data, total, unread] = await Promise.all([
    prisma.feedback.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        mood: true,
        message: true,
        page: true,
        isPhone: true,
        isRead: true,
        createdAt: true,
      },
    }),
    prisma.feedback.count(),
    prisma.feedback.count({ where: { isRead: false } }),
  ]);
  return NextResponse.json({
    data,
    total,
    unread,
    pages: Math.max(1, Math.ceil(total / PER_PAGE)),
  });
});

/** POST /api/feedback: send some from the demo. Body: { mood, message, page, isPhone } */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!user.isDemo) throw new ApiError(403, "Feedback comes from the demo");
  const ip = clientIp(Object.fromEntries(request.headers));
  await saveFeedback(user.id, ip, await readJson(request));
  return NextResponse.json({ status: "saved" }, { status: 201 });
});

/** PUT /api/feedback: mark everything as read. For the owner only. */
export const PUT = withUser(async (user) => {
  requireOwner(user);
  await prisma.feedback.updateMany({ where: { isRead: false }, data: { isRead: true } });
  return NextResponse.json({ status: "saved" });
});
