"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { GoalCard } from "@/components/GoalCard";
import { HoldingsTable, NoHoldings, walletName } from "@/components/HoldingsTable";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { LatestAlert, MoversPanel, ValueHero } from "@/components/Overview";
import { PortfolioDetails } from "@/components/PortfolioDetails";
import { NewPortfolio, PortfolioCards, PortfolioSettings } from "@/components/PortfolioForms";
import { PortfolioPicker, Select } from "@/components/PortfolioPicker";
import { PortfolioTools } from "@/components/PortfolioTools";
import { SinceLastVisit } from "@/components/SinceLastVisit";
import { StartGuide } from "@/components/StartGuide";
import { StartPortfolio } from "@/components/StartPortfolio";
import { SyncButton, useSync } from "@/components/SyncButton";
import { AddToken } from "@/components/TokenSearch";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Spinner,
} from "@/components/ui";
import { useApi, type AssetPage, type Summary, type Wallet } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import type { Tr } from "@/lib/language";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

const SharePicture = dynamic(
  () => import("@/components/SharePicture").then((m) => m.SharePicture),
  { ssr: false }
);

const SharePortfolio = dynamic(
  () => import("@/components/SharePortfolio").then((m) => m.SharePortfolio),
  { ssr: false }
);

const SORTS = [
  { value: "valueUsd:desc", label: "Highest value" },
  { value: "valueUsd:asc", label: "Lowest value" },
  { value: "change24h:desc", label: "Biggest gain (24h)" },
  { value: "change24h:asc", label: "Biggest drop (24h)" },
  { value: "name:asc", label: "Name A to Z" },
  { value: "lastUpdated:desc", label: "Recently changed" },
];

/** How much of the total is staked, lent out or owed. Null when nothing is. */
function describeUses(tr: Tr, { stakedUsd, lentUsd, owedUsd }: Summary): string | null {
  const parts = [
    stakedUsd > 0 && tr("{0} is staked", tr.usd(stakedUsd)),
    lentUsd > 0 && tr("{0} is lent out", tr.usd(lentUsd)),
  ].filter((part) => part !== false);
  const sentences = [
    parts.length > 0 && tr("Of what you have, {0}.", tr.list(parts)),
    owedUsd > 0 && tr("The {0} you borrowed is already taken off.", tr.usd(owedUsd)),
  ].filter(Boolean);
  return sentences.length > 0 ? sentences.join(" ") : null;
}

/** What someone made or lost, and what of it isn't simply lying there. */
function Results({ summary }: { summary: Summary }) {
  const tr = useTr();
  const { gain, takenUsd, tokenCount } = summary;
  const uses = describeUses(tr, summary);
  const small = "text-[0.9375rem] font-normal text-mute";
  return (
    <>
      {(gain || takenUsd !== null) && (
        <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-lg font-medium">
          {gain && (
            <p>
              <Change
                percent={gain.gainPercent ?? gain.gainUsd}
                text={`${tr.gain(gain.gainUsd)}${
                  gain.gainPercent === null ? "" : ` (${formatPercent(gain.gainPercent)})`
                }`}
              />{" "}
              <span className={small}>
                {tr(
                  "since you bought{0}",
                  gain.coins < tokenCount && tr(", for {0} of {1} coins", gain.coins, tokenCount)
                )}
              </span>
            </p>
          )}
          {takenUsd !== null && (
            <p>
              <Change percent={takenUsd} text={tr.gain(takenUsd)} />{" "}
              <span className={small}>{tr("from coins you sold")}</span>
            </p>
          )}
        </div>
      )}
      {uses && (
        <p className="mt-1 text-[0.9375rem] text-mute">
          {uses}{" "}
          {summary.stakedUsd > 0 && (
            <Link href="/guides/what-is-staking" className={linkClass}>
              {tr("What is staking?")}
            </Link>
          )}
        </p>
      )}
    </>
  );
}

/** The one page for everything someone has: its worth, the coins, and what to do with them. */
export function PortfolioView() {
  const tr = useTr();
  const [search, setSearch] = useState("");
  const [walletId, setWalletId] = useState("");
  const [sort, setSort] = useState(SORTS[0].value);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [sharing, setSharing] = useState<"picture" | "link" | null>(null);
  const { portfolios, portfolio, portfolioId, scoped, error: listError } = usePortfolio();
  const deferredSearch = useDeferredValue(search.trim());
  const { sync, syncing, notice } = useSync();

  const [field, order] = sort.split(":");
  const params = new URLSearchParams({ sort: field, order, page: String(page), limit: "25" });
  if (deferredSearch) params.set("search", deferredSearch);
  if (walletId) params.set("walletId", walletId);

  const { data, error } = useApi<AssetPage>(scoped(`/api/assets?${params}`));
  const { data: summary, error: summaryError } = useApi<Summary>(scoped("/api/dashboard/summary"));

  // Another portfolio starts with everything in it on screen.
  const [shownId, setShownId] = useState(portfolioId);
  if (shownId !== portfolioId) {
    setShownId(portfolioId);
    setSearch("");
    setWalletId("");
    setPage(1);
  }

  // A synced wallet that was never read gets read without being asked.
  const { data: read } = useApi<{ data: Wallet[] }>("/api/wallets");
  const neverSynced =
    read?.data.some(
      (w) => !w.lastSyncedAt && !w.syncError && w.portfolios.some((p) => p.isSynced)
    ) ?? false;
  useEffect(() => {
    if (neverSynced) sync(undefined);
  }, [neverSynced, sync]);

  const shown = portfolio ? [portfolio] : (portfolios ?? []);
  const hasTokens = !portfolios || shown.some((p) => p.tokenCount > 0);
  // Nothing to list yet, and the page says how to begin instead.
  const isStarting = !hasTokens && portfolio?.isSynced === false;
  const wallets = new Map(
    shown.filter((p) => p.isSynced).flatMap((p) => p.wallets.map((w) => [w.id, walletName(w)]))
  );
  const hasTyped = shown.some((p) => !p.isSynced && p.typedCount > 0);
  const sources = wallets.size + (hasTyped ? 1 : 0);

  /** Any change to the filters starts again from the first page. */
  const update = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Portfolio")}
        subtitle={tr.any(describeView(portfolio, portfolios?.length))}
      >
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
        <button onClick={() => setCreating(!creating)} className={primaryButton}>
          <Icon name="plus" />
          {tr("New portfolio")}
        </button>
      </PageHeader>
      {creating && <NewPortfolio onClose={() => setCreating(false)} />}
      {listError && <Notice tone="error">{tr.any(listError.message)}</Notice>}
      {notice}
      {summaryError && !summary && <Notice tone="error">{tr.any(summaryError.message)}</Notice>}
      <SinceLastVisit />
      <StartGuide />
      {hasTokens && (
        <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
          <ValueHero>{summary && <Results summary={summary} />}</ValueHero>
          <div className="hidden xl:grid">
            <MoversPanel />
          </div>
        </div>
      )}
      {portfolio ? (
        <>
          {isStarting && <StartPortfolio key={`start-${portfolio.id}`} portfolio={portfolio} />}
          <PortfolioSettings
            key={portfolio.id}
            portfolio={portfolio}
            isOnly={portfolios?.length === 1}
            sync={sync}
          />
          {!portfolio.isSynced && (
            <div id="add-token" className="scroll-mt-6">
              <AddToken key={`add-${portfolio.id}`} portfolioId={portfolio.id} />
            </div>
          )}
        </>
      ) : (
        portfolios && <PortfolioCards portfolios={portfolios} totalUsd={summary?.totalUsd} />
      )}
      {!isStarting && (
        <section className={`${cardClass} space-y-4 p-4 sm:p-5`}>
          <h2 className="font-semibold">{tr("Holdings")}</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              aria-label={tr("Search tokens")}
              placeholder={tr("Filter this list by name, symbol or contract")}
              value={search}
              onChange={(e) => update(setSearch)(e.target.value)}
              className={`${inputClass} sm:flex-1`}
            />
            <div className="flex gap-3">
              {sources > 1 && (
                <Select
                  aria-label={tr("Where it is")}
                  value={walletId}
                  onChange={(e) => update(setWalletId)(e.target.value)}
                  className="min-w-0 flex-1 sm:w-48 sm:flex-none"
                >
                  <option value="">{hasTyped ? tr("All sources") : tr("All wallets")}</option>
                  {[...wallets].map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                  {hasTyped && <option value="typed">{tr("Added by hand")}</option>}
                </Select>
              )}
              <Select
                aria-label={tr("Sort by")}
                value={sort}
                onChange={(e) => update(setSort)(e.target.value)}
                className="min-w-0 flex-1 sm:w-56 sm:flex-none"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {tr(s.label)}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          {error && !data ? (
            <Notice tone="error">{tr.any(error.message)}</Notice>
          ) : !data ? (
            <div className="h-96 animate-pulse rounded-xl bg-raised" />
          ) : data.data.length === 0 && syncing ? (
            <p className="flex items-center justify-center gap-3 p-10 text-soft">
              <Spinner />
              {tr("Reading your wallet...")}
            </p>
          ) : data.data.length === 0 ? (
            <NoHoldings
              filtered={Boolean(deferredSearch || walletId)}
              isSynced={shown.some((p) => p.isSynced)}
            />
          ) : (
            <HoldingsTable
              assets={data.data}
              totalUsd={summary?.totalUsd ?? 0}
              editable={portfolio?.isSynced === false}
            />
          )}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2 text-[0.9375rem] text-mute">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1}
                className={secondaryButton}
              >
                {tr("Previous")}
              </button>
              {tr("Page {0} of {1}", page, data.pagination.totalPages)}
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= data.pagination.totalPages}
                className={secondaryButton}
              >
                {tr("Next")}
              </button>
            </div>
          )}
        </section>
      )}
      {hasTokens && (
        <>
          <div className="xl:hidden">
            <MoversPanel />
          </div>
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            <GoalCard />
            <LatestAlert />
          </div>
          <PortfolioDetails />
        </>
      )}
      <PortfolioTools />
      {summary && summary.totalUsd > 0 && (
        <p className="flex flex-wrap gap-x-5 gap-y-1">
          <button onClick={() => setSharing("picture")} className={linkClass}>
            {tr("Make a picture to share")}
          </button>
          <button onClick={() => setSharing("link")} className={linkClass}>
            {tr("Share by private link")}
          </button>
        </p>
      )}
      {summary && sharing === "picture" && (
        <SharePicture summary={summary} onClose={() => setSharing(null)} />
      )}
      {sharing === "link" && (
        <SharePortfolio portfolio={portfolio} onClose={() => setSharing(null)} />
      )}
    </div>
  );
}
