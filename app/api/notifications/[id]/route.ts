import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/** DELETE /api/notifications/[id]: throw one away. The alert it came from stays as it is. */
export const DELETE = withUser(
  async (user, _request: Request, { params }: { params: Promise<{ id: string }> }) => {
    // Already gone, for instance from another tab, is what was asked for too.
    await prisma.notification.deleteMany({ where: { id: (await params).id, userId: user.id } });
    return NextResponse.json({ success: true });
  }
);
