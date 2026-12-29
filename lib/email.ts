/** Sends email through Resend. Without a key, everything that needs it stays hidden. */
const url = () => `${process.env.EMAIL_API_URL || "https://api.resend.com"}/emails`;

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);

/** Throws when it wasn't taken. What goes wrong is told without saying who it was for. */
export async function sendEmail(email: Email): Promise<void> {
  const res = await fetch(url(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, ...email, to: [email.to] }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`The email service answered HTTP ${res.status}`);
}
