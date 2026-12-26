"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { HoldingsTable, NoHoldings } from "@/components/HoldingsTable";
import { ConnectButton, DemoButton } from "@/components/SignIn";
import { SummaryCards } from "@/components/SummaryCards";
import { SyncButton, useSync } from "@/components/SyncButton";
import {
  cardClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Skeleton,
  Spinner,
} from "@/components/ui";
import { useAddWallet } from "@/components/AddWallet";
import { PortfolioPicker } from "@/components/PortfolioPicker";
import {
  errorMessage,
  useApi,
  type AssetPage,
  type Portfolio,
  type Wallet,
} from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

const FEATURES = [
  {
    title: "Every token, one total",
    text: "Keep several portfolios. Sync one with your wallets, or type in what you like.",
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

/** An empty portfolio, and the two ways to fill it. */
function StartPortfolio({ portfolio }: { portfolio: Portfolio }) {
  const { data: session } = useSession();
  const add = useAddWallet();
  const address = session?.user.address ?? "";
  return (
    <section className={`${cardClass} p-6`}>
      <h2 className="text-lg font-semibold text-white">{portfolio.name} is empty</h2>
      <p className="mt-1 text-sm text-gray-400">
        How do you want to fill it? You can change later.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-gray-800 p-4">
          <h3 className="font-medium text-white">Sync with your wallet</h3>
          <p className="text-sm text-gray-400">
            Shows the real tokens and amounts in {formatAddress(address)}. Nothing to sign.
          </p>
          <button
            onClick={() => add.mutate({ address, portfolioId: portfolio.id })}
            disabled={add.isPending || session?.user.isDemo}
            className={primaryButton}
          >
            {add.isPending ? "Reading your wallet..." : "Sync my wallet"}
          </button>
        </div>
        <div className="space-y-3 rounded-lg border border-gray-800 p-4">
          <h3 className="font-medium text-white">Add tokens by hand</h3>
          <p className="text-sm text-gray-400">
            Search for a token and type in an amount. Your wallet won&apos;t change it.
          </p>
          <Link href="/portfolio" className={`${secondaryButton} inline-block`}>
            Add tokens
          </Link>
        </div>
      </div>
      {add.error && (
        <div className="mt-4">
          <Notice tone="error">{errorMessage(add.error)}</Notice>
        </div>
      )}
    </section>
  );
}

function Home() {
  const { portfolios, portfolio, scoped } = usePortfolio();
  const { data, error } = useApi<AssetPage>(scoped("/api/assets?limit=5"));
  const { data: wallets } = useApi<{ data: Wallet[] }>("/api/wallets");
  const { sync, syncing, notice } = useSync();

  // A synced wallet that was never read gets read without being asked.
  const neverSynced =
    wallets?.data.some(
      (w) => !w.lastSyncedAt && !w.syncError && w.portfolios.some((p) => p.isSynced)
    ) ?? false;
  useEffect(() => {
    if (neverSynced) sync(undefined);
  }, [neverSynced, sync]);

  const isEmpty = portfolio && !portfolio.isSynced && portfolio.typedCount === 0;
  return (
    <div className="space-y-6">
      <PageHeader title="Home" subtitle={describeView(portfolio, portfolios?.length)}>
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
      {notice}
      {isEmpty ? (
        <StartPortfolio key={portfolio.id} portfolio={portfolio} />
      ) : (
        <>
          <SummaryCards />
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Top holdings</h2>
              <Link href="/portfolio" className="text-sm text-indigo-300 hover:text-indigo-200">
                See everything
              </Link>
            </div>
            {error && !data ? (
              <Notice tone="error">{error.message}</Notice>
            ) : !data ? (
              <Skeleton className="h-64" />
            ) : data.data.length > 0 ? (
              <HoldingsTable assets={data.data} />
            ) : syncing ? (
              <div
                className={`${cardClass} flex items-center justify-center gap-3 p-10 text-gray-300`}
              >
                <Spinner /> Reading your wallet from Ethereum...
              </div>
            ) : (
              <NoHoldings isSynced={portfolio?.isSynced ?? true} />
            )}
          </section>
        </>
      )}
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
