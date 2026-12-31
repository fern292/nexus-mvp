import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { ApiError } from "@/lib/api-error";
import { sendEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/escape-html";
import type { Tr } from "@/lib/language";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";

const MINUTES = 10;
/**
 * With ten codes a day and five tries for each, guessing one address's code takes decades. Nobody
 * gets more email from this than that either, whoever asks for it.
 */
const MAX_TRIES = 5;
const PER_ADDRESS = [
  { max: 3, seconds: 10 * 60 },
  { max: 10, seconds: 24 * 60 * 60 },
];
const PER_VISITOR = [
  { max: 5, seconds: 10 * 60 },
  { max: 30, seconds: 24 * 60 * 60 },
];
const TOO_MANY = "That's a lot of codes. Use the last one you got, or try again later.";

/** An email address as it is stored, or null when it isn't one. */
export function readEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254) return null;
  return /^[^\s@<>"',;:\\()[\]\p{Cc}]{1,64}@([a-z\d]([a-z\d-]{0,61}[a-z\d])?\.)+[a-z][a-z\d-]{0,61}[a-z\d]$/u.test(
    email
  )
    ? email
    : null;
}

/** So that a copy of the database can't be used to sign in during those minutes. */
const hashCode = (email: string, code: string) =>
  createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(`email-code\0${email}\0${code}`)
    .digest("hex");

function write(tr: Tr, code: string) {
  const lines = [
    tr("You asked for this code to sign in to Folioheron. It works for {0} minutes.", MINUTES),
    tr("Never give it to anyone, also not to someone who says they are from Folioheron."),
    tr("If you didn't ask for it, you can ignore this email. Nobody gets in without the code."),
  ];
  const subject = tr("{0} is your Folioheron code", code);
  const p = (text: string) =>
    `<p style="margin:16px 0 0;font-size:16px;line-height:1.5">${escapeHtml(text)}</p>`;
  return {
    subject,
    text: [code, ...lines].join("\n\n"),
    // A whole document in a named language, as filters trust loose pieces of HTML less.
    html: `<!doctype html><html lang="${tr.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(subject)}</title></head><body style="margin:0"><div style="max-width:480px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#1b2740"><p style="margin:0;font-size:18px;font-weight:bold">Folioheron</p><p style="margin:24px 0 0;font-size:36px;font-weight:bold;letter-spacing:6px">${code}</p>${lines.map(p).join("")}</div></body></html>`,
  };
}

/** Send a new code to an address. The one before it stops working. */
export async function sendCode(input: unknown, ip: string, tr: Tr): Promise<void> {
  const email = readEmail(input);
  if (!email) throw new ApiError(400, "That doesn't look like an email address");
  for (const [kind, who, limits] of [
    ["email-from", ip, PER_VISITOR],
    ["email-to", email, PER_ADDRESS],
  ] as const) {
    for (const limit of limits) {
      if (!(await allowAttempt(`${kind}-${limit.seconds}`, who, limit))) {
        throw new ApiError(429, TOO_MANY);
      }
    }
  }
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  const fresh = {
    code: hashCode(email, code),
    tries: 0,
    expires: new Date(Date.now() + MINUTES * 60_000),
  };
  await prisma.emailCode.upsert({
    where: { email },
    create: { email, ...fresh },
    update: fresh,
  });
  try {
    await sendEmail({ to: email, ...write(tr, code) });
  } catch (err) {
    logError("[email] Sending a code failed:", err);
    throw new ApiError(502, "The email couldn't be sent. Try again in a minute.");
  }
}

/** Whether this is the code that was sent there. True once, after which it is gone. */
export async function checkCode(email: string, input: unknown): Promise<boolean> {
  const code = String(input ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return false;
  // Counted before looking, so that many tries at once are still five.
  const { count } = await prisma.emailCode.updateMany({
    where: { email, tries: { lt: MAX_TRIES }, expires: { gt: new Date() } },
    data: { tries: { increment: 1 } },
  });
  if (count === 0) return false;
  const sent = await prisma.emailCode.findUnique({ where: { email } });
  const given = hashCode(email, code);
  if (!sent || !timingSafeEqual(Buffer.from(sent.code), Buffer.from(given))) return false;
  const used = await prisma.emailCode.deleteMany({ where: { email, code: given } });
  return used.count === 1;
}
