import { NextRequest, NextResponse } from "next/server";
import { ApiError, clampInt, readJson, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/** GET /api/notifications: newest first. Query: unread ("true"), limit (up to 100) */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const [data, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id, ...(params.get("unread") === "true" ? { read: false } : {}) },
      orderBy: { createdAt: "desc" },
      take: clampInt(params.get("limit"), 50, 1, 100),
    }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return NextResponse.json({ data, unreadCount });
});

/** PUT /api/notifications: mark as read. Body: { ids: string[] } or { markAll: true } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { ids, markAll } = await readJson(request);
  const list = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  if (markAll !== true && list.length === 0) throw new ApiError(400, "Nothing to mark as read");

  await prisma.notification.updateMany({
    where: { userId: user.id, read: false, ...(markAll === true ? {} : { id: { in: list } }) },
    data: { read: true },
  });
  return NextResponse.json({ success: true });
});
