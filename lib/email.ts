import { logError } from "@/lib/log";

/** Sends email through Resend. Without a key, everything that needs it stays hidden. */
const url = () => `${process.env.EMAIL_API_URL || "https://api.resend.com"}/emails`;

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
  headers?: Record<string, string>;
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);

const post = (path: string, body: unknown) =>
  fetch(`${url()}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
const ready = (email: Email) => ({ from: process.env.EMAIL_FROM, ...email, to: [email.to] });

/** Throws when it wasn't taken. What goes wrong is told without saying who it was for. */
export async function sendEmail(email: Email): Promise<void> {
  const res = await post("", ready(email));
  if (!res.ok) throw new Error(`The email service answered HTTP ${res.status}`);
}

/** Send up to a hundred at once. False when none of them were taken, and throws without an answer. */
export async function sendEmails(emails: Email[]): Promise<boolean> {
  const res = await post("/batch", emails.map(ready));
  if (!res.ok) {
    logError(
      "[email] A batch was refused:",
      new Error(`The email service answered HTTP ${res.status}`)
    );
  }
  return res.ok;
}
