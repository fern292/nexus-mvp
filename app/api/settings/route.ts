import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { appUrl, emailEnabled } from "@/lib/config";
import { feedbackFor } from "@/lib/feedback";
import { isDiscordWebhook, sendEmail } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 60 * 60 * 1000;
const RESEND_WAIT_MS = 60 * 1000;

/** GET /api/settings: where alerts can go. The webhook itself is a secret, so it isn't sent. */
export const GET = withUser(async (user) => {
  const row = await prisma.user.findUnique({
    where: { id: user.id },
    select: { email: true, emailVerified: true, discordWebhookUrl: true },
  });
  return NextResponse.json({
    emailAvailable: emailEnabled() && !user.isDemo,
    email: row?.emailVerified ? row.email : null,
    hasDiscord: Boolean(row?.discordWebhookUrl),
    feedback: await feedbackFor(user),
  });
});

/**
 * PUT /api/settings: Body: { email } or { discordWebhookUrl }. An empty value removes it.
 * A new email address is only used after its owner opens the link we send there.
 */
export const PUT = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);

  if (typeof body.discordWebhookUrl === "string") {
    const url = body.discordWebhookUrl.trim();
    if (url && !isDiscordWebhook(url)) {
      throw new ApiError(400, "That isn't a Discord webhook address");
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { discordWebhookUrl: url || null },
    });
    return NextResponse.json({ status: "saved" });
  }

  if (typeof body.email !== "string") throw new ApiError(400, "Nothing to save");
  const email = body.email.trim().toLowerCase();
  if (!email) {
    await prisma.user.update({
      where: { id: user.id },
      data: { email: null, emailVerified: null },
    });
    return NextResponse.json({ status: "saved" });
  }
  // Anyone can open a demo, and it mustn't be a way to send mail to somebody else.
  if (user.isDemo) throw new ApiError(403, "The demo doesn't send email");
  if (!emailEnabled()) throw new ApiError(400, "Email isn't set up on this server");
  if (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    throw new ApiError(400, "Enter an email address");
  }

  const prefix = `email:${user.id}:`;
  const recent = await prisma.verificationToken.findFirst({
    where: {
      identifier: { startsWith: prefix },
      expires: { gt: new Date(Date.now() + TOKEN_TTL_MS - RESEND_WAIT_MS) },
    },
  });
  if (recent) throw new ApiError(429, "Wait a minute before asking for another email");

  const token = randomBytes(32).toString("hex");
  await prisma.verificationToken.deleteMany({ where: { identifier: { startsWith: prefix } } });
  await prisma.verificationToken.create({
    data: {
      identifier: `${prefix}${email}`,
      token: createHash("sha256").update(token).digest("hex"),
      expires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });
  try {
    await sendEmail(
      email,
      "Confirm your email for Nexus alerts",
      `Open this link to get your Nexus alerts at this address:\n\n${appUrl()}/confirm-email?token=${token}\n\nThe link works for one hour. If you didn't ask for this, ignore this email.`
    );
  } catch (err) {
    console.error("[settings] Confirmation email failed:", err);
    throw new ApiError(502, "The confirmation email couldn't be sent");
  }
  return NextResponse.json({ status: "confirmation-sent" });
});
