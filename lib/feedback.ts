import { isAddress } from "viem";
import { ApiError, type CurrentUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

export const MAX_FEEDBACK_LENGTH = 1000;
const PER_DEMO = 10;
const PER_HOUR = 5;
const PER_DAY_IN_ALL = 200;
const DAY_MS = 24 * 60 * 60 * 1000;

const MOODS = ["GOOD", "OKAY", "BAD"] as const;
export type Mood = (typeof MOODS)[number];

/**
 * Who may read feedback: the wallets in OWNER_ADDRESS. Without it nobody can, and what visitors
 * send is kept until there is someone.
 */
export function isOwner({ address, isDemo }: CurrentUser): boolean {
  const owners = (process.env.OWNER_ADDRESS ?? "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter((a) => isAddress(a, { strict: false })) as string[];
  return !isDemo && owners.includes(address?.toLowerCase());
}

export function requireOwner(user: CurrentUser) {
  // The same answer as for a page that doesn't exist.
  if (!isOwner(user)) throw new ApiError(404, "Not found");
}

/** For the settings page: how much there is to read. Null for everyone but the owner. */
export async function feedbackFor(user: CurrentUser) {
  if (!isOwner(user)) return null;
  return { unread: await prisma.feedback.count({ where: { isRead: false } }) };
}

/** Keep what a visitor wrote. Only what they typed, the page they were on and phone or not. */
export async function saveFeedback(
  visitorId: string,
  ip: string,
  body: Record<string, unknown>
): Promise<void> {
  // A box that people don't see. Something that fills it in is told it worked.
  if (body.website) return;

  const mood = MOODS.find((m) => m === body.mood);
  if (!mood) throw new ApiError(400, "Pick how it's going first");
  const message =
    typeof body.message === "string"
      ? body.message
          // Control and direction characters could make a text look like something else.
          .replace(/(?!\n)[\p{Cc}\p{Bidi_Control}]/gu, "")
          .trim()
      : "";
  if (!message) throw new ApiError(400, "Write a few words first");
  if (message.length > MAX_FEEDBACK_LENGTH) {
    throw new ApiError(400, `Keep it to ${MAX_FEEDBACK_LENGTH} characters`);
  }
  const page =
    typeof body.page === "string" && /^\/[a-z-]{0,30}$/.test(body.page) ? body.page : "/";

  const mine = await prisma.feedback.findMany({ where: { visitorId }, select: { message: true } });
  if (mine.some((f) => f.message === message)) return;
  const today = { createdAt: { gt: new Date(Date.now() - DAY_MS) } };
  if (
    mine.length >= PER_DEMO ||
    (await prisma.feedback.count({ where: today })) >= PER_DAY_IN_ALL ||
    !(await allowAttempt("feedback", ip, { max: PER_HOUR, seconds: 60 * 60 }))
  ) {
    throw new ApiError(429, "That's a lot of feedback, thank you. Please try again later.");
  }
  await prisma.feedback.create({
    data: { visitorId, mood, message, page, isPhone: body.isPhone === true },
  });
}
