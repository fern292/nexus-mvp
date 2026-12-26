import { NextRequest, NextResponse } from "next/server";
import { parseChannel, parseThreshold } from "@/lib/alert-input";
import { ApiError, readJson, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

async function findOwn(userId: string, id: string) {
  const alert = await prisma.alert.findFirst({ where: { id, userId } });
  if (!alert) throw new ApiError(404, "Alert not found");
  return alert;
}

/** PUT /api/alerts/[id]: change an alert. Body: { isActive?, threshold?, channel? } */
export const PUT = withUser(async (user, request: NextRequest, { params }: Context) => {
  const existing = await findOwn(user.id, (await params).id);
  const body = await readJson(request);

  const alert = await prisma.alert.update({
    where: { id: existing.id },
    data: {
      // Turning an alert back on, or moving its threshold, makes it ready to fire again.
      ...(typeof body.isActive === "boolean"
        ? { isActive: body.isActive, ...(body.isActive ? { armed: true } : {}) }
        : {}),
      ...(body.threshold !== undefined
        ? { threshold: parseThreshold(body.threshold, existing.type), armed: true }
        : {}),
      ...(body.channel !== undefined ? { channel: parseChannel(body.channel) } : {}),
    },
  });
  return NextResponse.json({ data: alert });
});

/** DELETE /api/alerts/[id] */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  const existing = await findOwn(user.id, (await params).id);
  await prisma.alert.delete({ where: { id: existing.id } });
  return NextResponse.json({ success: true });
});
