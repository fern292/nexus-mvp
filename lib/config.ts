/** Public address of this deployment, used in notifications and to check sign-in messages. */
export function appUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

/**
 * Where Folioheron was before it moved. Its pages lead to the new address, but services that were told
 * to call the old one, such as Alchemy and a scheduler, can keep doing that.
 */
export const oldUrl = () => process.env.OLD_URL?.replace(/\/+$/, "") || null;

/** Demo mode lets visitors try everything with a demo wallet instead of their own. */
export const demoEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** The S&P 500 comes from a service that only answers with a (free) key. */
export const sp500Enabled = () => Boolean(process.env.FRED_API_KEY);

/** The portfolio every account starts with. */
export const FIRST_PORTFOLIO = "My portfolio";
