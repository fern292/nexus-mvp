"use client";

import Link from "next/link";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider, useSession } from "next-auth/react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Arrivals, useSampleArrival } from "@/components/Arrivals";
import { Mark } from "@/components/icons";
import { Nav, SettingsLink } from "@/components/Nav";
import { AccountMenu } from "@/components/SignIn";
import { AuthProvider } from "@/lib/wallet";

function DemoBanner() {
  const { data: session } = useSession();
  const showSample = useSampleArrival();
  if (!session?.user.isDemo) return null;
  const link = "rounded font-medium text-ink underline underline-offset-4 hover:text-warn";
  return (
    <p className="bg-rail px-4 py-2 text-center text-sm text-warn lg:bg-transparent lg:pb-0 lg:pt-4">
      You&apos;re in the demo. Wallets, balances and prices here are sample data. See coins arrive:{" "}
      <button onClick={() => showSample("few")} className={link}>
        a few
      </button>{" "}
      or{" "}
      <button onClick={() => showSample("many")} className={link}>
        a lot
      </button>
    </p>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const signedIn = status === "authenticated";
  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-xl bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      {signedIn && <Nav />}
      <div
        className={`min-h-screen bg-no-repeat ${
          signedIn ? "bg-aura-soft pb-24 lg:pb-0 lg:pl-[92px]" : "bg-aura"
        }`}
      >
        <header
          className={`flex items-center justify-between gap-4 px-4 py-4 sm:px-6 ${
            signedIn ? "bg-rail lg:hidden" : "mx-auto max-w-6xl"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 rounded-lg text-xl font-semibold">
            <Mark />
            Nexus
          </Link>
          <div className="flex min-w-0 items-center gap-5">
            {signedIn && <SettingsLink />}
            <AccountMenu />
          </div>
        </header>
        <DemoBanner />
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl p-4 outline-none sm:p-6"
        >
          {children}
        </main>
      </div>
    </>
  );
}

function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15_000 } } })
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** Start with an empty cache per account, so one person's data never shows up for the next. */
function PerAccount({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  return <QueryProvider key={session?.user.id ?? "signed-out"}>{children}</QueryProvider>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthProvider>
        <PerAccount>
          <ErrorBoundary>
            <Arrivals>
              <Frame>{children}</Frame>
            </Arrivals>
          </ErrorBoundary>
        </PerAccount>
      </AuthProvider>
    </SessionProvider>
  );
}
