"use client";

import { LanguageSelect, useTr } from "@/components/Language";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { SessionProvider, useSession } from "next-auth/react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Arrivals } from "@/components/Arrivals";
import { CountPage } from "@/components/CountPage";
import { FeedbackButton } from "@/components/FeedbackButton";
import { Mark } from "@/components/icons";
import { Live } from "@/components/Live";
import { ExtraLink, Nav } from "@/components/Nav";
import { VisitClock } from "@/components/SinceLastVisit";
import { AccountMenu } from "@/components/SignIn";
import { Tour } from "@/components/Tour";
import { api, errorMessage } from "@/lib/client-api";
import type { CoinSize } from "@/lib/coin-size";
import { doEarlyTap } from "@/lib/early-taps";
import { prepareForOffline } from "@/lib/install";
import { AuthProvider, useAuth } from "@/lib/wallet";
import { primaryButton } from "@/components/ui";
import { DemoDialogs } from "@/components/DemoDialogs";
import { demoDaysLeft } from "@/lib/demo-week";
import { TOOLS } from "@/lib/tools";

function DemoBanner() {
  const tr = useTr();
  const { data: session } = useSession();
  const { hasEmail, openDemoDialog } = useAuth();
  const [now] = useState(() => Date.now());
  const queryClient = useQueryClient();
  const receive = useMutation({
    mutationFn: (size: CoinSize) => api("/api/demo/receive", "POST", { size }),
    // The same look for new coins that every wallet gets, only without the wait.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/arrivals"], exact: true }),
  });
  const router = useRouter();
  const send = useMutation({
    mutationFn: () => api("/api/demo/send", "POST"),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      // Where the warning is.
      router.push("/alerts");
    },
  });
  const isBusy = receive.isPending || send.isPending;
  const error = receive.error ?? send.error;
  if (!session?.user.isDemo) return null;
  const ends = hasEmail && session.user.demoEnds;
  const days = ends ? demoDaysLeft(ends, now) : 0;
  const link =
    "rounded font-medium text-ink underline underline-offset-4 hover:text-warn disabled:opacity-60";
  return (
    <section
      aria-label={tr("About this demo")}
      className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 bg-rail px-4 py-2 text-center text-sm text-warn lg:bg-transparent lg:pb-0 lg:pt-4"
    >
      {ends && (
        <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <p className="font-medium text-ink">
            {days > 1
              ? tr(
                  "This demo is yours for {0} more days. Add your email address to keep what you made.",
                  days
                )
              : tr(
                  "This demo ends within a day. Add your email address now to keep what you made."
                )}
          </p>
          <button onClick={() => openDemoDialog("keep")} className={primaryButton}>
            {tr("Keep my portfolio")}
          </button>
        </div>
      )}
      <p>
        {tr.rich(
          "You're using a demo wallet: the coins are pretend, the prices are real. See what happens when you receive <0>a few coins</0> or <1>a lot</1>, or when <2>some leave</2>.",
          (s) => (
            <button onClick={() => receive.mutate("few")} disabled={isBusy} className={link}>
              {s}
            </button>
          ),
          (s) => (
            <button onClick={() => receive.mutate("many")} disabled={isBusy} className={link}>
              {s}
            </button>
          ),
          (s) => (
            <button onClick={() => send.mutate()} disabled={isBusy} className={link}>
              {s}
            </button>
          )
        )}
      </p>
      <FeedbackButton />
      {error && (
        <p role="alert" className="w-full text-loss">
          {tr.any(errorMessage(error))}
        </p>
      )}
    </section>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const tr = useTr();
  useEffect(prepareForOffline, []);
  useEffect(doEarlyTap, []);
  const { status } = useSession();
  const signedIn = status === "authenticated";
  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-xl bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {tr("Skip to content")}
      </a>
      {signedIn && <Nav />}
      <div
        className={`min-h-screen bg-no-repeat ${
          signedIn ? "bg-aura-soft pb-24 lg:pb-0 lg:pl-[5.75rem]" : "bg-aura"
        }`}
      >
        <header
          className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6 ${
            signedIn ? "bg-rail lg:hidden" : "mx-auto max-w-6xl"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 rounded-lg text-xl font-semibold">
            <Mark />
            {tr("Folioheron")}
          </Link>
          <div className="ml-auto flex min-w-0 items-center gap-4 sm:gap-5">
            {status === "unauthenticated" &&
              [
                ["/market", "Market Watch"],
                [TOOLS, "All tools"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="hidden rounded text-[0.9375rem] font-medium text-soft hover:text-ink sm:inline"
                >
                  {tr(label)}
                </Link>
              ))}
            {!signedIn && <LanguageSelect className="py-2 text-[0.9375rem]" />}
            <ExtraLink to="help" />
            {signedIn && <ExtraLink to="settings" />}
            <AccountMenu />
          </div>
        </header>
        <DemoBanner />
        <DemoDialogs />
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

/**
 * `hasEmail` is whether this Folioheron can send codes to sign in with. `isStranger` is for someone
 * who can't be signed in, who then gets the page at once instead of after a check.
 */
export function AppShell({
  hasEmail,
  isStranger,
  children,
}: {
  hasEmail: boolean;
  isStranger: boolean;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider session={isStranger ? null : undefined}>
      <AuthProvider hasEmail={hasEmail}>
        <PerAccount>
          <ErrorBoundary>
            <Live />
            <VisitClock />
            <CountPage />
            <Arrivals>
              <Tour>
                <Frame>{children}</Frame>
              </Tour>
            </Arrivals>
          </ErrorBoundary>
        </PerAccount>
      </AuthProvider>
    </SessionProvider>
  );
}
