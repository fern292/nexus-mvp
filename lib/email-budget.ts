import { prisma } from "@/lib/prisma";
import { attemptsSoFar, countAttempt } from "@/lib/rate-limit";

/**
 * Resend's free plan sends 100 emails a day, and codes to sign in come out of the same hundred. So
 * everything else together gets fewer.
 */
export const perDay = () => Math.max(1, Number(process.env.NEWS_PER_DAY) || 80);

const KIND = "alert-emails";
// The day of the email service starts at midnight in UTC.
const today = () => new Date().toISOString().slice(0, 10);

/** How many emails that aren't codes can still go out today. */
export async function roomToday(): Promise<number> {
  const [news, alerts] = await Promise.all([
    prisma.newsDelivery.count({ where: { sentAt: { gte: new Date(today()) } } }),
    attemptsSoFar(KIND, today()),
  ]);
  return Math.max(0, perDay() - news - alerts);
}

export const countAlertEmail = () => countAttempt(KIND, today(), 24 * 60 * 60);
