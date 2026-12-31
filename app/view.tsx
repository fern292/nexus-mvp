"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useAddWallet } from "@/components/AddWallet";
import { NoHoldings } from "@/components/HoldingsTable";
import { Icon } from "@/components/icons";
import { Landing } from "@/components/Landing";
import { LatestAlert, MoversList, PortfolioList, ValueHero } from "@/components/Overview";
import { PortfolioPicker } from "@/components/PortfolioPicker";
import { SinceLastVisit } from "@/components/SinceLastVisit";
import { StartGuide } from "@/components/StartGuide";
import { SyncButton, useSync } from "@/components/SyncButton";
import {
  cardClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Spinner,
} from "@/components/ui";
import { errorMessage, useApi, type Portfolio, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

/** An empty portfolio, and the two ways to fill it. */
function StartPortfolio({ portfolio }: { portfolio: Portfolio }) {
  const tr = useTr();
  const { data: session } = useSession();
  const add = useAddWallet();
  const address = session?.user.address;
  const choice = "flex flex-col items-start gap-3 rounded-2xl bg-raised p-5";
  const bySync = (
    <div key="sync" className={choice}>
      <Icon name="sync" className="h-7 w-7 text-accent" />
      <h3 className="font-semibold">
        {address ? tr("Sync with your wallet") : tr("Sync with a wallet")}
      </h3>
      <p className="flex-1 text-soft">
        {address
          ? tr("Shows the real tokens and amounts in {0}. Nothing to sign.", formatAddress(address))
          : tr(
              "Paste a wallet's address to see the real tokens and amounts in it. Nothing to sign."
            )}
      </p>
      {address ? (
        <button
          onClick={() => add.mutate({ address, portfolioId: portfolio.id })}
          disabled={add.isPending}
          className={primaryButton}
        >
          {add.isPending ? tr("Reading your wallet...") : tr("Sync my wallet")}
        </button>
      ) : (
        <Link href="/wallets" className={secondaryButton}>
          {tr("Add a wallet")}
        </Link>
      )}
    </div>
  );
  const byHand = (
    <div key="hand" className={choice}>
      <Icon name="hand" className="h-7 w-7 text-accent" />
      <h3 className="font-semibold">{tr("Add tokens by hand")}</h3>
      <p className="flex-1 text-soft">
        {tr("Search for a token and type in an amount. Your wallet won't change it.")}
      </p>
      <Link href="/portfolio" className={address ? secondaryButton : primaryButton}>
        {tr("Add tokens")}
      </Link>
    </div>
  );
  return (
    <section className={`${cardClass} p-5 sm:p-7`}>
      <h2 className="text-xl font-semibold">{tr("{0} is empty", portfolio.name)}</h2>
      <p className="mt-1 text-mute">{tr("How do you want to fill it? You can change later.")}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {address ? [bySync, byHand] : [byHand, bySync]}
      </div>
      {add.error && (
        <div className="mt-4">
          <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>
        </div>
      )}
    </section>
  );
}

function Home() {
  const tr = useTr();
  const { portfolios, portfolio, error } = usePortfolio();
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

  const shown = portfolio ? [portfolio] : portfolios;
  const hasTokens = !shown || shown.some((p) => p.tokenCount > 0);
  return (
    <div className="space-y-5">
      <PageHeader title={tr("Home")} subtitle={tr.any(describeView(portfolio, portfolios?.length))}>
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
      {notice}
      {error && <Notice tone="error">{tr.any(error.message)}</Notice>}
      <SinceLastVisit />
      {hasTokens ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8">
          <div className="space-y-5">
            <ValueHero compact />
            <PortfolioList className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10.5rem),1fr))] gap-4" />
            <div className="hidden lg:block">
              <LatestAlert />
            </div>
          </div>
          <MoversList />
          <div className="lg:hidden">
            <LatestAlert />
          </div>
        </div>
      ) : portfolio && !portfolio.isSynced ? (
        <StartPortfolio key={portfolio.id} portfolio={portfolio} />
      ) : (
        <section className={cardClass}>
          {syncing ? (
            <p className="flex items-center justify-center gap-3 p-10 text-soft">
              <Spinner />
              {tr("Reading your wallet...")}
            </p>
          ) : (
            <NoHoldings isSynced={shown!.some((p) => p.isSynced)} />
          )}
        </section>
      )}
      <StartGuide />
    </div>
  );
}

export function HomeView() {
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
