import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { noteDrift } from "@/lib/drift";
import { prisma } from "@/lib/prisma";
import { readMix } from "@/lib/targets";

/** GET /api/targets/alert: whether you are told when a coin drifts from the mix you want. */
export const GET = withUser(async (user) => {
  const { driftCheckedAt } = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { driftCheckedAt: true },
  });
  return NextResponse.json({ data: { isOn: driftCheckedAt !== null } });
});

/** PUT /api/targets/alert: switch it on or off. Body: { isOn } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { isOn } = await readJson(request);
  if (typeof isOn !== "boolean") throw new ApiError(400, "Say whether it should be on");
  // What is far off already is on the page where this is switched on, so that is no news.
  if (isOn) await noteDrift(user.id, await readMix(user.id));
  await prisma.user.update({
    where: { id: user.id },
    data: { driftCheckedAt: isOn ? new Date() : null },
  });
  return NextResponse.json({ data: { isOn } });
});
