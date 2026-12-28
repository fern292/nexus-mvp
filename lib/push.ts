import { createECDH, createHash, hkdfSync } from "node:crypto";
import type { PushDevice } from "@prisma/client";
import { sendNotification, WebPushError } from "web-push";
import { ApiError } from "@/lib/api";
import { appUrl } from "@/lib/config";
import { coverAmounts } from "@/lib/hidden";
import { type Language, readLanguage, translateSentence } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { logError } from "@/lib/log";
import { wordsOf } from "@/lib/words";

export const MAX_DEVICES = 10;

/** The push services browsers use, so that the server can't be pointed at arbitrary addresses. */
const SERVICES = [
  /^fcm\.googleapis\.com$/,
  /^([\w-]+\.)*push\.services\.mozilla\.com$/,
  /^([\w-]+\.)*push\.apple\.com$/,
  /^([\w-]+\.)*notify\.windows\.com$/,
];

function isPushAddress(value: string): boolean {
  if (value.length > 1000 || !URL.canParse(value)) return false;
  const { protocol, hostname, port, username } = new URL(value);
  return (
    protocol === "https:" &&
    !port &&
    !username &&
    SERVICES.some((service) => service.test(hostname))
  );
}

/**
 * The key pair that proves to a push service that a message is from this Folioheron. It is made from
 * NEXTAUTH_SECRET, so there is nothing more to set up. With a new secret, devices have to be
 * switched on again.
 */
export function pushKeys(): { publicKey: string; privateKey: string } {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  const pair = createECDH("prime256v1");
  const bytes = Buffer.from(hkdfSync("sha256", secret, "", "nexus push notifications", 32));
  pair.setPrivateKey(bytes);
  return {
    publicKey: pair.getPublicKey().toString("base64url"),
    privateKey: bytes.toString("base64url"),
  };
}

/** What a browser hands over when notifications are switched on in it. */
export function parseDevice(body: Record<string, unknown>) {
  const { endpoint, keys } = body as { endpoint?: unknown; keys?: Record<string, unknown> };
  const isKey = (value: unknown, bytes: number): value is string =>
    typeof value === "string" &&
    /^[\w-]+$/.test(value) &&
    Buffer.from(value, "base64url").length === bytes;
  if (typeof endpoint !== "string" || !isPushAddress(endpoint)) {
    throw new ApiError(400, "Folioheron can't send notifications to this browser");
  }
  if (!isKey(keys?.p256dh, 65) || !isKey(keys?.auth, 16)) {
    throw new ApiError(400, "This browser's keys are missing. Try again.");
  }
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

/** How a page recognises its own device in the list, without the address being sent around. */
export const deviceMark = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex");

interface Push {
  title: string;
  message: string;
  /** Opened when the notification is pressed. */
  path: string;
  /** Nothing in it is about someone's own money, so it is never covered. */
  isPublic?: boolean;
}

async function sendTo(
  device: PushDevice,
  { title, message, path, isPublic }: Push
): Promise<boolean> {
  const { endpoint, p256dh, auth } = device;
  const words = wordsOf(readLanguage(device.language));
  const isCovered = !device.showsAmounts && !isPublic;
  const write = (text: string) => translateSentence(words, isCovered ? coverAmounts(text) : text);
  const own = { path, title: write(title), message: write(message) };
  const url = appUrl();
  try {
    await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(own), {
      vapidDetails: {
        // Where the push service can find out who is sending. It takes no address without https.
        subject: url.startsWith("https:") ? url : "https://example.com",
        ...pushKeys(),
      },
      // A price from yesterday is no news.
      TTL: 12 * 60 * 60,
      urgency: "high",
      timeout: 10_000,
    });
    return true;
  } catch (err) {
    const status = err instanceof WebPushError ? err.statusCode : null;
    // Switched off in the browser, or made with an older key.
    if (status === 404 || status === 410 || status === 403) {
      await prisma.pushDevice.deleteMany({ where: { id: device.id } });
    }
    logError("[push] Failed:", status ?? err);
    return false;
  }
}

/** Show something on every device someone switched on. Never fails: it is in the app as well. */
export async function pushToDevices(userId: string, push: Push): Promise<void> {
  try {
    const devices = await prisma.pushDevice.findMany({ where: { userId } });
    await Promise.all(devices.map((device) => sendTo(device, push)));
  } catch (err) {
    logError("[push] Failed:", err);
  }
}

/** Switch a device on, and show right away that it works. */
export async function addDevice(userId: string, body: Record<string, unknown>, language: Language) {
  const { endpoint, ...keys } = parseDevice(body);
  // Whoever uses the browser now gets its notifications, and nobody who used it before.
  const device = await prisma.pushDevice.upsert({
    where: { endpoint },
    create: { userId, endpoint, language, ...keys },
    // Whoever had it before chose for themselves, so amounts start covered again.
    update: { userId, language, showsAmounts: false, ...keys },
  });
  const isSent = await sendTo(device, {
    title: "Alerts are on",
    message: "This is how Folioheron tells you when an alert fires.",
    path: "/alerts",
  });
  if (!isSent) {
    await prisma.pushDevice.deleteMany({ where: { id: device.id } });
    throw new ApiError(502, "The notification service didn't take it. Try again in a minute.");
  }
  // The ones that were switched on longest ago make room.
  const old = await prisma.pushDevice.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    skip: MAX_DEVICES,
    select: { id: true },
  });
  if (old.length > 0) {
    await prisma.pushDevice.deleteMany({ where: { id: { in: old.map(({ id }) => id) } } });
  }
}
