"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider, useSession } from "next-auth/react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Sidebar } from "@/components/Sidebar";
import { AccountMenu } from "@/components/SignIn";
import { AuthProvider } from "@/lib/wallet";

function DemoBanner() {
  const { data: session } = useSession();
  if (!session?.user.isDemo) return null;
  return (
    <p className="border-b border-amber-800/50 bg-amber-950/40 px-4 py-2 text-center text-sm text-amber-200">
      You&apos;re in the demo. Wallets, balances and prices here are sample data.
    </p>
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SessionProvider>
      <AuthProvider>
        <PerAccount>
          <ErrorBoundary>
            {sidebarOpen && (
              <div
                className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
              <header className="flex items-center justify-between border-b border-gray-800 px-4 py-3 lg:px-6 lg:py-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white lg:hidden"
                    aria-label="Open menu"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16M4 18h16"
                      />
                    </svg>
                  </button>
                  <span className="hidden text-base font-semibold sm:inline lg:text-lg">
                    Nexus Portfolio
                  </span>
                </div>
                <AccountMenu />
              </header>
              <DemoBanner />
              <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">{children}</main>
            </div>
          </ErrorBoundary>
        </PerAccount>
      </AuthProvider>
    </SessionProvider>
  );
}
