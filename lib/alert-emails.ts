import { ApiError } from "@/lib/api-error";
import { appUrl } from "@/lib/config";
import { countAlertEmail, roomToday } from "@/lib/email-budget";
import { type Email, emailEnabled, sendEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/escape-html";
import { coverAmounts } from "@/lib/hidden";
import { type Language, makeTr, readLanguage } from "@/lib/language";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";
import { countAttempt } from "@/lib/rate-limit";
import { waysToStop } from "@/lib/stop-emails";
import { wordsOf } from "@/lib/words";

/** More than this in a day is no help to anyone. The rest is in the app. */
export const MAX_PER_DAY = 10;

export interface AlertText {
  title: string;
  message: string;
  /** What the button in it opens. */
  path: string;
  /** Nothing in it is about someone's own money. */
  isPublic?: boolean;
}

/**
 * Anyone can send a coin that is named after a website, and mail programs turn that into a link. A
 * space without a width after the dot keeps it a name.
 */
const withoutLinks = (text: string) =>
  text
    .replace(/\p{Cc}+/gu, " ")
    .replace(/:\/\//g, ":\u200b//")
    .replace(/([\p{L}\d-])\.(?=\p{L}{2})/gu, "$1.\u200b");

function write(
  { title, message, path, isPublic }: AlertText,
  to: { userId: string; email: string; language: Language; isLast: boolean }
): Email {
  const tr = makeTr(to.language, wordsOf(to.language));
  // An email passes through others on its way, so it never says how much someone has.
  const say = (text: string) => withoutLinks(tr.any(isPublic ? text : coverAmounts(text)));
  const [subject, body] = [say(title), say(message)];
  const { link: stop, headers } = waysToStop("alerts", to.userId);
  const open = `${appUrl()}${path}`;
  const last = to.isLast
    ? tr("This is the last email for today. If there is more, you find it in Folioheron.")
    : "";
  const why = tr("You get this because you switched on alerts by email in Folioheron.");
  const p = (text: string) =>
    `<p style="margin:16px 0 0;font-size:16px;line-height:1.6">${escapeHtml(text)}</p>`;
  const small = "margin:16px 0 0;font-size:13px;line-height:1.5;color:#5b6577";
  return {
    to: to.email,
    subject,
    text: [
      subject,
      body,
      last,
      `${tr("Open Folioheron")}: ${open}`,
      `--\n${why}\n${tr("Stop these emails")}: ${stop}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: `<div style="max-width:560px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;color:#1b2740"><p style="margin:0;font-size:18px;font-weight:bold">Folioheron</p><p style="margin:24px 0 0;font-size:20px;font-weight:bold;line-height:1.4">${escapeHtml(subject)}</p>${p(body)}${last && p(last)}<p style="margin:24px 0 0"><a href="${open}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#1d5fc4;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">${escapeHtml(tr("Open Folioheron"))}</a></p><hr style="margin:32px 0 0;border:0;border-top:1px solid #d9dfe8"><p style="${small}">${escapeHtml(why)} <a href="${stop}" style="color:#1d5fc4">${escapeHtml(tr("Stop these emails"))}</a></p></div>`,
    headers,
  };
}

/** False when someone or everyone together had enough of them today. Throws when it wasn't taken. */
async function send(userId: string, email: string, language: Language, alert: AlertText) {
  const count = await countAttempt("alert-emails-to", userId, 24 * 60 * 60);
  if (count > MAX_PER_DAY) return false;
  if ((await roomToday()) === 0) {
    logError("[email] Alerts stay in the app:", new Error("Today's emails are used up"));
    return false;
  }
  await countAlertEmail();
  await sendEmail(write(alert, { userId, email, language, isLast: count === MAX_PER_DAY }));
  return true;
}

/** Email an alert to whoever asked for that. Never fails: it is in the app as well. */
export async function emailAlert(userId: string, alert: AlertText): Promise<void> {
  if (!emailEnabled()) return;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, alertEmails: true },
    });
    if (!user?.email || !user.alertEmails) return;
    await send(userId, user.email, readLanguage(user.alertEmails), alert);
  } catch (err) {
    logError("[email] An alert wasn't sent:", err);
  }
}

/** Switch alerts by email on or off. A first one shows right away that they arrive. */
export async function wantAlertEmails(userId: string, wants: boolean, language: Language) {
  if (!wants) {
    await prisma.user.updateMany({ where: { id: userId }, data: { alertEmails: null } });
    return;
  }
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!emailEnabled() || !user?.email) {
    throw new ApiError(400, "Add your email address in Settings first");
  }
  const isSent = await send(userId, user.email, language, {
    title: "Alerts by email are on",
    message: "This is how Folioheron tells you when an alert fires.",
    path: "/alerts",
    isPublic: true,
  }).catch((err) => {
    logError("[email] The first alert wasn't sent:", err);
    throw new ApiError(502, "The email couldn't be sent. Try again in a minute.");
  });
  if (!isSent) throw new ApiError(429, "No more emails can go out today. Try again tomorrow.");
  await prisma.user.updateMany({
    // Only while there is still an address, as it could have been removed meanwhile.
    where: { id: userId, email: { not: null } },
    data: { alertEmails: language },
  });
}
