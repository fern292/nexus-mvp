"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { HoldingsTable, NoHoldings } from "@/components/HoldingsTable";
import { ConnectButton, DemoButton } from "@/components/SignIn";
import { SummaryCards } from "@/components/SummaryCards";
import { SyncButton, useSync } from "@/components/SyncButton";
import { cardClass, Notice, PageHeader, Skeleton, Spinner } from "@/components/ui";
import { useApi, type AssetPage, type Wallet } from "@/lib/client-api";

const FEATURES = [
  {
    title: "Every token, one total",
    text: "Your ETH and tokens across up to ten wallets, priced and added up.",
  },
  {
    title: "Alerts that reach you",
    text: "Set a price or a 24-hour drop. Hear about it in the app, by email or in Discord.",
  },
  {
    title: "Read-only by design",
    text: "You sign one free message to log in. Nexus never asks to move your funds.",
  },
];

function Landing() {
  return (
    <div className="mx-auto max-w-4xl py-8 lg:py-16">
      <h1 className="max-w-2xl text-4xl font-bold leading-tight text-white lg:text-5xl">
        See what your Ethereum wallets are worth
      </h1>
      <p className="mt-4 max-w-xl text-lg text-gray-300">
        Connect MetaMask to see your tokens with live prices, and get told when one of them moves.
      </p>
      <div className="mt-8 flex flex-wrap items-start gap-3">
        <ConnectButton size="lg" />
        <DemoButton />
      </div>
      <ul className="mt-16 grid gap-4 md:grid-cols-3">
        {FEATURES.map((f) => (
          <li key={f.title} className={`${cardClass} p-5`}>
            <h2 className="font-semibold text-white">{f.title}</h2>
            <p className="mt-2 text-sm text-gray-400">{f.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Home() {
  const { data, error } = useApi<AssetPage>("/api/assets?limit=5");
  const { data: wallets } = useApi<{ data: Wallet[] }>("/api/wallets");
  const { sync, syncing, notice } = useSync();

  // A new account has a wallet that was never read, so read it without being asked.
  const neverSynced = wallets?.data.some((w) => !w.lastSyncedAt && !w.syncError) ?? false;
  useEffect(() => {
    if (neverSynced) sync(undefined);
  }, [neverSynced, sync]);

  return (
    <div className="space-y-6">
      <PageHeader title="Home" subtitle="Your portfolio at a glance">
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
      {notice}
      <SummaryCards />
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Top holdings</h2>
          <Link href="/portfolio" className="text-sm text-indigo-300 hover:text-indigo-200">
            Full portfolio
          </Link>
        </div>
        {error && !data ? (
          <Notice tone="error">{error.message}</Notice>
        ) : !data ? (
          <Skeleton className="h-64" />
        ) : data.data.length > 0 ? (
          <HoldingsTable assets={data.data} />
        ) : syncing ? (
          <div className={`${cardClass} flex items-center justify-center gap-3 p-10 text-gray-300`}>
            <Spinner /> Reading your wallet from Ethereum...
          </div>
        ) : (
          <NoHoldings />
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  const { status } = useSession();
  if (status === "loading") {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }
  return status === "authenticated" ? <Home /> : <Landing />;
}
