import type { Metadata, Viewport } from "next";
import { theme } from "@/lib/theme";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { AppShell } from "@/components/AppShell";
import { appUrl } from "@/lib/config";
import { readTextSize, TEXT_SIZE_COOKIE } from "@/lib/text-size";
import "./globals.css";

// IBM Plex Sans, served from here so that no page has to call another site for it.
const plex = localFont({
  src: [
    { path: "./fonts/plex-sans-400.woff2", weight: "400" },
    { path: "./fonts/plex-sans-500.woff2", weight: "500" },
    { path: "./fonts/plex-sans-600.woff2", weight: "600" },
  ],
  variable: "--font-plex",
});
/** Amounts and prices, so that digits line up under each other. */
const plexMono = localFont({
  src: [
    { path: "./fonts/plex-mono-400.woff2", weight: "400" },
    { path: "./fonts/plex-mono-500.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
});
/** Letters such as ő and ł. Only fetched by a page that has one. */
const plexExtended = localFont({
  src: [
    { path: "./fonts/plex-sans-ext-400.woff2", weight: "400" },
    { path: "./fonts/plex-sans-ext-500.woff2", weight: "500" },
    { path: "./fonts/plex-sans-ext-600.woff2", weight: "600" },
  ],
  variable: "--font-plex-ext",
  preload: false,
  adjustFontFallback: false,
});

const title = "Nexus Portfolio: Ethereum portfolio tracker";
const description =
  "Every token in your Ethereum wallets, what it's worth right now, and alerts when prices move.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: title, template: "%s | Nexus" },
  description,
  openGraph: { title, description, type: "website", siteName: "Nexus Portfolio" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = { themeColor: theme.rail };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Each visit gets its own script nonce (see proxy.ts), so pages can't be built ahead of time.
  await connection();
  const textSize = readTextSize((await cookies()).get(TEXT_SIZE_COOKIE)?.value);
  return (
    <html lang="en" data-text={textSize}>
      <body
        className={`${plex.variable} ${plexExtended.variable} ${plexMono.variable} min-h-screen bg-ground font-sans text-ink`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
