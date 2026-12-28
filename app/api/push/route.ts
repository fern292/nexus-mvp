import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { isLanguage, LANGUAGE_COOKIE, readLanguage } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { addDevice, deviceMark, pushKeys } from "@/lib/push";
import { allowAttempt } from "@/lib/rate-limit";

/** GET /api/push: what a browser needs to switch notifications on, and which devices have them. */
export const GET = withUser(async (user) => {
  const devices = await prisma.pushDevice.findMany({
    where: { userId: user.id },
    select: { endpoint: true, showsAmounts: true },
  });
  return NextResponse.json({
    data: {
      publicKey: pushKeys().publicKey,
      devices: devices.map(({ endpoint }) => deviceMark(endpoint)),
      showingAmounts: devices
        .filter(({ showsAmounts }) => showsAmounts)
        .map(({ endpoint }) => deviceMark(endpoint)),
    },
  });
});

/** POST /api/push: switch a device on. Body: a browser's PushSubscription. Sends a first one. */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("push", user.id, { max: 10 }))) {
    throw new ApiError(429, "That's a lot of tries. Wait a minute.");
  }
  const chosen = request.cookies.get(LANGUAGE_COOKIE)?.value;
  const language = readLanguage(chosen, request.headers.get("accept-language"));
  await addDevice(user.id, await readJson(request), language);
  return NextResponse.json({ status: "on" }, { status: 201 });
});

/**
 * PATCH /api/push: choose how a device's notifications are written.
 * Body: { endpoint, language?, showsAmounts? }.
 */
export const PATCH = withUser(async (user, request: NextRequest) => {
  const { endpoint, language, showsAmounts } = await readJson(request);
  if (language !== undefined && !isLanguage(language)) {
    throw new ApiError(400, "Folioheron doesn't speak that language");
  }
  if (showsAmounts !== undefined && typeof showsAmounts !== "boolean") {
    throw new ApiError(400, "Choose whether amounts are shown");
  }
  await prisma.pushDevice.updateMany({
    where: { userId: user.id, endpoint: String(endpoint ?? "") },
    data: { language, showsAmounts },
  });
  return NextResponse.json({ status: "saved" });
});

/** DELETE /api/push: switch a device off. Body: { endpoint }. */
export const DELETE = withUser(async (user, request: NextRequest) => {
  const { endpoint } = await readJson(request);
  await prisma.pushDevice.deleteMany({
    where: { userId: user.id, endpoint: String(endpoint ?? "") },
  });
  return NextResponse.json({ status: "off" });
});
