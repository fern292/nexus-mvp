import { liveOrigin } from "@/lib/live";

const WALLETCONNECT_VERIFY = "https://verify.walletconnect.org";

/** What a page may load and where it may connect. See proxy.ts. */
export function contentSecurityPolicy(nonce: string): string {
  const dev = process.env.NODE_ENV === "development";
  const walletConnect = Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID);
  const live = liveOrigin();
  const connect = [
    "'self'",
    // Says when something changed.
    ...(live ? [live] : []),
    // Carries the one signature request to a wallet on a phone, and tells it which site asks.
    ...(walletConnect ? ["wss://relay.walletconnect.org", WALLETCONNECT_VERIFY] : []),
  ];
  return [
    "default-src 'self'",
    // React needs eval in development only, for its error messages.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    // Shows notifications while Folioheron is closed.
    "worker-src 'self'",
    // Charts set sizes in style attributes, which nonces don't cover.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connect.join(" ")}`,
    // Folioheron's own price box, where someone makes one for their website.
    `frame-src 'self'${walletConnect ? ` ${WALLETCONNECT_VERIFY}` : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** The nonce in a policy, for a script that a page writes itself. */
export const readNonce = (policy: string | null) => policy?.match(/'nonce-([^']+)'/)?.[1];
