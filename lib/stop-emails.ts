import { createHmac, timingSafeEqual } from "node:crypto";
import { appUrl } from "@/lib/config";
import { prisma } from "@/lib/prisma";

/** The kinds of email someone can ask for, and what stops each. */
const STOPS = {
  news: { newsSince: null },
  alerts: { alertEmails: null },
};
export type EmailKind = keyof typeof STOPS;

const sign = (kind: EmailKind, userId: string) =>
  createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(`stop-${kind}\0${userId}`)
    .digest("base64url");

/** What the link in an email carries. It can do one thing: stop that kind for that account. */
export const stopToken = (kind: EmailKind, userId: string) => `${userId}.${sign(kind, userId)}`;

/** The link to stop, and what lets Gmail and others show a button of their own for it. */
export function waysToStop(kind: EmailKind, userId: string) {
  const token = encodeURIComponent(stopToken(kind, userId));
  return {
    link: `${appUrl()}/unsubscribe?u=${token}`,
    headers: {
      "List-Unsubscribe": `<${appUrl()}/api/newsletter/unsubscribe?u=${token}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

/** Stop what this link was made for. Null when it isn't one of ours. */
export async function stopEmails(token: unknown): Promise<EmailKind | null> {
  const [userId, given, ...rest] = String(token ?? "").split(".");
  if (!userId || !given || rest.length > 0) return null;
  const kind = (Object.keys(STOPS) as EmailKind[]).find((k) => {
    const [a, b] = [Buffer.from(given), Buffer.from(sign(k, userId))];
    return a.length === b.length && timingSafeEqual(a, b);
  });
  if (!kind) return null;
  // The email can be from before the account was joined to another.
  const joined = await prisma.joinedAccount.findUnique({ where: { oldId: userId } });
  const id = joined?.userId ?? userId;
  await prisma.user.updateMany({ where: { id }, data: STOPS[kind] });
  return kind;
}
