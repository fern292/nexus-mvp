import type { Metadata } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { AppShell } from "@/components/AppShell";
import { appUrl } from "@/lib/config";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Each visit gets its own script nonce (see proxy.ts), so pages can't be built ahead of time.
  await connection();
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen bg-gray-950 font-sans text-white`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
