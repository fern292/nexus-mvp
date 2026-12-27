import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { addDevice, deviceMark, pushKeys } from "@/lib/push";
import { allowAttempt } from "@/lib/rate-limit";

/** GET /api/push: what a browser needs to switch notifications on, and which devices have them. */
export const GET = withUser(async (user) => {
  const devices = await prisma.pushDevice.findMany({
    where: { userId: user.id },
    select: { endpoint: true },
  });
  return NextResponse.json({
    data: {
      publicKey: pushKeys().publicKey,
      devices: devices.map(({ endpoint }) => deviceMark(endpoint)),
    },
  });
});

/** POST /api/push: switch a device on. Body: a browser's PushSubscription. Sends a first one. */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("push", user.id, { max: 10 }))) {
    throw new ApiError(429, "That's a lot of tries. Wait a minute.");
  }
  await addDevice(user.id, await readJson(request));
  return NextResponse.json({ status: "on" }, { status: 201 });
});

/** DELETE /api/push: switch a device off. Body: { endpoint }. */
export const DELETE = withUser(async (user, request: NextRequest) => {
  const { endpoint } = await readJson(request);
  await prisma.pushDevice.deleteMany({
    where: { userId: user.id, endpoint: String(endpoint ?? "") },
  });
  return NextResponse.json({ status: "off" });
});
