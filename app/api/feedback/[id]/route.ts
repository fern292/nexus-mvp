import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { requireOwner } from "@/lib/feedback";
import { prisma } from "@/lib/prisma";

/** DELETE /api/feedback/[id]: throw one away for good. For the owner only. */
export const DELETE = withUser(
  async (user, _request: Request, { params }: { params: Promise<{ id: string }> }) => {
    requireOwner(user);
    await prisma.feedback.deleteMany({ where: { id: (await params).id } });
    return NextResponse.json({ status: "deleted" });
  }
);
