import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { readNonce } from "@/lib/content-security-policy";
import { emailEnabled } from "@/lib/email";
import { AppShell } from "@/components/AppShell";
import { LanguageProvider } from "@/components/Language";
import { appUrl } from "@/lib/config";
import { CURRENCY_COOKIE, readCurrency } from "@/lib/currency";
import { getCurrency } from "@/lib/exchange-rates";
import { HIDDEN_COOKIE, readHidden } from "@/lib/hidden";
import { REMEMBER_TAPS } from "@/lib/early-taps";
import { hasSession } from "@/lib/first-look";
import { getLanguage, getTr } from "@/lib/language-server";
import { wordsOf } from "@/lib/words";
import { barColors, LOOK_COOKIE, readLook } from "@/lib/look";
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

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getTr();
  const title = tr("Folioheron: crypto portfolio tracker and alerts");
  return {
    metadataBase: new URL(appUrl()),
    title: { default: title, template: "%s | Folioheron" },
    // Most pages only hold what someone has. Those open to all say so with publicPage().
    robots: { index: false },
    appleWebApp: { capable: true, title: "Folioheron", statusBarStyle: "black" },
  };
}

const getLook = async () => readLook((await cookies()).get(LOOK_COOKIE)?.value);

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: barColors(await getLook()) };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Each visit gets its own script nonce (see proxy.ts), so pages can't be built ahead of time.
  await connection();
  const nonce = readNonce((await headers()).get("content-security-policy"));
  const language = await getLanguage();
  const textSize = readTextSize((await cookies()).get(TEXT_SIZE_COOKIE)?.value);
  const currency = await getCurrency(readCurrency((await cookies()).get(CURRENCY_COOKIE)?.value));
  return (
    <html lang={language} data-text={textSize} data-look={await getLook()}>
      <body
        className={`${plex.variable} ${plexExtended.variable} ${plexMono.variable} min-h-screen bg-ground font-sans text-ink`}
      >
        {/* The browser hides the nonce from scripts, so React sees none where it wrote one. */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: REMEMBER_TAPS }}
        />
        <LanguageProvider
          language={language}
          words={wordsOf(language)}
          currency={currency}
          startsHidden={readHidden((await cookies()).get(HIDDEN_COOKIE)?.value)}
        >
          <AppShell hasEmail={emailEnabled()} isStranger={!(await hasSession())}>
            {children}
          </AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
