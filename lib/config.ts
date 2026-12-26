/** Public address of this deployment, used in emails and to check sign-in messages. */
export function appUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

/** Demo mode lets visitors look around with sample data and no wallet. */
export const demoEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
