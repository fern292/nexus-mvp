import { createHmac, timingSafeEqual } from "node:crypto";
import type { CurrentUser } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { appUrl } from "@/lib/config";
import { emailEnabled, escapeHtml, sendEmail, sendEmails, type Email } from "@/lib/email";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { runAfter } from "@/lib/run-after";

export const MAX_SUBJECT = 150;
export const MAX_BODY = 20_000;
const BATCH = 50;
const BATCHES_PER_RUN = 4;

/** The law wants a postal address in every newsletter, so without one nothing goes out. */
const postalAddress = () => process.env.NEWS_ADDRESS?.trim() ?? "";

/**
 * Resend's free plan sends 100 emails a day, and codes to sign in come out of the same hundred. The
 * rest of a newsletter goes out on the days after.
 */
const perDay = () => Math.max(1, Number(process.env.NEWS_PER_DAY) || 80);

const sign = (userId: string) =>
  createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(`stop-news\0${userId}`)
    .digest("base64url");

/** What the link in a newsletter carries. It can do one thing: stop them for that account. */
export const stopToken = (userId: string) => `${userId}.${sign(userId)}`;

/** Stop the news for whoever this link was made for. False when it isn't one of ours. */
export async function stopNews(token: unknown): Promise<boolean> {
  const [userId, given, ...rest] = String(token ?? "").split(".");
  if (!userId || !given || rest.length > 0) return false;
  const [a, b] = [Buffer.from(given), Buffer.from(sign(userId))];
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  await prisma.user.updateMany({ where: { id: userId }, data: { newsSince: null } });
  return true;
}

/** Remember since when someone wants news. Asking again doesn't change since when. */
export async function wantNews(userId: string, wants: boolean): Promise<void> {
  await prisma.user.updateMany({
    where: wants ? { id: userId, email: { not: null }, newsSince: null } : { id: userId },
    data: { newsSince: wants ? new Date() : null },
  });
}

interface Letter {
  subject: string;
  body: string;
}

/** Plain text as it was typed: an empty line starts a paragraph, and web addresses can be pressed. */
function toHtml(body: string): string {
  return body
    .split(/\n{2,}/)
    .map((paragraph) => {
      const text = escapeHtml(paragraph.trim())
        .replace(/https?:\/\/[^\s<]*[^\s<.,;:!?)]/g, (url) =>
          // What was escaped after the address isn't part of it.
          url.replace(
            /^(.*?)((?:&(?:gt|quot);.*)?)$/,
            (_, link, rest) => `<a href="${link}" style="color:#1d5fc4">${link}</a>${rest}`
          )
        )
        .replace(/\n/g, "<br>");
      return `<p style="margin:16px 0 0;font-size:16px;line-height:1.6">${text}</p>`;
    })
    .join("");
}

function write({ subject, body }: Letter, to: string, userId: string): Email {
  const token = encodeURIComponent(stopToken(userId));
  const stop = `${appUrl()}/unsubscribe?u=${token}`;
  const why = "You get this because you asked for news from Folioheron.";
  const small = "margin:16px 0 0;font-size:13px;line-height:1.5;color:#5b6577";
  return {
    to,
    subject,
    text: `${body}\n\n--\n${why}\nStop these emails: ${stop}\n\nFolioheron, ${postalAddress()}`,
    html: `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#1b2740"><p style="margin:0;font-size:18px;font-weight:bold">Folioheron</p>${toHtml(body)}<hr style="margin:32px 0 0;border:0;border-top:1px solid #d9dfe8"><p style="${small}">${why} <a href="${stop}" style="color:#1d5fc4">Stop these emails</a></p><p style="${small}">Folioheron, ${escapeHtml(postalAddress())}</p></div>`,
    // Gmail and others show a button of their own for this.
    headers: {
      "List-Unsubscribe": `<${appUrl()}/api/newsletter/unsubscribe?u=${token}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

function readLetter(input: Record<string, unknown>): Letter {
  const subject = typeof input.subject === "string" ? input.subject.trim() : "";
  const body = typeof input.body === "string" ? input.body.replace(/\r\n?/g, "\n").trim() : "";
  if (!subject || /\p{Cc}/u.test(subject)) throw new ApiError(400, "Give it a subject");
  if (!body) throw new ApiError(400, "Write something first");
  if (subject.length > MAX_SUBJECT || body.length > MAX_BODY) {
    throw new ApiError(400, "That's too long");
  }
  return { subject, body };
}

function requireReady() {
  if (!emailEnabled()) throw new ApiError(400, "RESEND_API_KEY and EMAIL_FROM aren't set yet");
  if (!postalAddress()) throw new ApiError(400, "NEWS_ADDRESS, your postal address, isn't set yet");
}

const onTheList = { email: { not: null }, newsSince: { not: null } };

/** For the owner's page: numbers only. Nobody's address is ever shown. */
export async function newsletterOverview() {
  const [joined, letters] = await Promise.all([
    prisma.user.count({ where: onTheList }),
    prisma.newsletter.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { _count: { select: { deliveries: true } } },
    }),
  ]);
  return {
    joined,
    perDay: perDay(),
    missing: [
      ...(emailEnabled() ? [] : ["RESEND_API_KEY", "EMAIL_FROM"]),
      ...(postalAddress() ? [] : ["NEWS_ADDRESS"]),
    ],
    letters: letters.map(({ id, subject, body, createdAt, finishedAt, _count }) => ({
      id,
      subject,
      body,
      createdAt,
      finishedAt,
      sent: _count.deliveries,
    })),
  };
}

/** Send it to the owner alone, as everyone else would get it. */
export async function sendTest(user: CurrentUser, input: Record<string, unknown>): Promise<void> {
  const letter = readLetter(input);
  requireReady();
  const own = await prisma.user.findUnique({ where: { id: user.id }, select: { email: true } });
  if (!own?.email) {
    throw new ApiError(
      400,
      "Add your email address in Settings first, so there's somewhere to send it"
    );
  }
  await sendEmail(write({ ...letter, subject: `[Test] ${letter.subject}` }, own.email, user.id));
}

/** Send it to everyone who asked for news before now. */
export async function sendToAll(input: Record<string, unknown>): Promise<void> {
  const letter = readLetter(input);
  requireReady();
  // Pressing twice, or a second tab.
  const same = { ...letter, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } };
  if ((await prisma.newsletter.count({ where: same })) > 0) {
    throw new ApiError(409, "You sent this one already");
  }
  if ((await prisma.user.count({ where: onTheList })) === 0) {
    throw new ApiError(400, "Nobody is on the list yet");
  }
  await prisma.newsletter.create({ data: letter });
  runAfter(sendDueNews);
}

/**
 * Send on the newsletters that aren't finished, oldest first, as far as today's number allows. Each
 * account is written down before its email goes out, so two runs at once never send one twice.
 */
export async function sendDueNews(): Promise<number> {
  if (!emailEnabled() || !postalAddress()) return 0;
  let sent = 0;
  for (let i = 0; i < BATCHES_PER_RUN; i++) {
    const letter = await prisma.newsletter.findFirst({
      where: { finishedAt: null },
      orderBy: { createdAt: "asc" },
    });
    if (!letter) break;
    // The day of the email service starts at midnight in UTC.
    const midnight = new Date(new Date().toISOString().slice(0, 10));
    const today = await prisma.newsDelivery.count({ where: { sentAt: { gte: midnight } } });
    const room = Math.min(BATCH, perDay() - today);
    if (room <= 0) break;

    const newsletterId = letter.id;
    const next = await prisma.user.findMany({
      where: {
        email: { not: null },
        newsSince: { lte: letter.createdAt },
        newsDeliveries: { none: { newsletterId } },
      },
      orderBy: { id: "asc" },
      take: room,
      select: { id: true, email: true },
    });
    if (next.length === 0) {
      await prisma.newsletter.update({
        where: { id: newsletterId },
        data: { finishedAt: new Date() },
      });
      continue;
    }
    const claimed = await prisma.newsDelivery.createManyAndReturn({
      data: next.map(({ id }) => ({ newsletterId, userId: id })),
      skipDuplicates: true,
      select: { userId: true },
    });
    const ours = new Set(claimed.map((c) => c.userId));
    const emails = next
      .filter(({ id }) => ours.has(id))
      .map(({ id, email }) => write(letter, email!, id));
    if (emails.length === 0) continue;
    try {
      const wasTaken = await sendEmails(emails);
      if (!wasTaken) {
        await prisma.newsDelivery.deleteMany({
          where: { newsletterId, userId: { in: [...ours] } },
        });
        break;
      }
      sent += emails.length;
    } catch (err) {
      // No answer, so it may have gone out. One newsletter too few is better than two of the same.
      logError("[news] No answer from the email service:", err);
      break;
    }
  }
  return sent;
}
