import { emailEnabled } from "@/lib/config";
import { announce } from "@/lib/live";
import { prisma } from "@/lib/prisma";
import { pushToDevices } from "@/lib/push";

export type NotificationChannel = "EMAIL" | "DISCORD" | "INAPP";

/** Only real Discord webhooks, so the server can't be pointed at arbitrary addresses. */
export function isDiscordWebhook(value: string): boolean {
  return /^https:\/\/(?:(?:ptb|canary)\.)?discord\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(value);
}

export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend answered HTTP ${res.status}`);
}

async function sendDiscord(webhookUrl: string, title: string, message: string): Promise<void> {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      embeds: [
        { title, description: message, color: 0x6366f1, timestamp: new Date().toISOString() },
      ],
      allowed_mentions: { parse: [] },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Discord answered HTTP ${res.status}`);
}

/**
 * Tell a user something happened. It always lands in the app and on the devices they switched on;
 * email and Discord come on top.
 * When one of those fails, the in-app copy says so instead of hiding it.
 */
export async function notify(input: {
  userId: string;
  alertId?: string;
  channel: NotificationChannel;
  title: string;
  message: string;
  /** What a notification on a device opens. */
  path?: string;
}): Promise<void> {
  const { userId, alertId, channel, title, message, path = "/alerts" } = input;
  let deliveryError: string | null = null;

  if (channel !== "INAPP") {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, emailVerified: true, discordWebhookUrl: true },
    });
    try {
      if (channel === "EMAIL") {
        if (!emailEnabled()) deliveryError = "Email isn't set up on this server.";
        else if (!user.email || !user.emailVerified) deliveryError = "No confirmed email address.";
        else await sendEmail(user.email, title, message);
      } else if (!user.discordWebhookUrl) {
        deliveryError = "No Discord webhook saved.";
      } else {
        await sendDiscord(user.discordWebhookUrl, title, message);
      }
    } catch (err) {
      console.error(`[notify] ${channel} failed:`, err instanceof Error ? err.message : err);
      deliveryError = channel === "EMAIL" ? "The email couldn't be sent." : "Discord refused it.";
    }
  }

  await prisma.notification.create({
    data: {
      userId,
      alertId,
      channel,
      title,
      message,
      metadata: deliveryError ? { deliveryError } : undefined,
    },
  });
  announce(userId, "notifications");
  await pushToDevices(userId, { title, message, path });
}
