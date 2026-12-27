import { mainnet } from "viem/chains";

/** Public address of this deployment, used in emails and to check sign-in messages. */
export function appUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

/** Demo mode lets visitors try everything with a demo wallet instead of their own. */
export const demoEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** The S&P 500 comes from a service that only answers with a (free) key. */
export const sp500Enabled = () => Boolean(process.env.FRED_API_KEY);

/** The Ethereum node a visitor's own browser asks for their ENS name. */
export const BROWSER_RPC_URL = mainnet.rpcUrls.default.http[0];

/** The portfolio every account starts with. */
export const FIRST_PORTFOLIO = "My portfolio";
