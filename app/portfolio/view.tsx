"use client";

import { FAMILY_SHEET } from "@/lib/family-sheet";
import { TIMING } from "@/lib/buy-timing";
import { CHECKUP } from "@/lib/checkup-notes";
import { LOAN_WATCH } from "@/lib/loan";
import { INFLATION } from "@/lib/inflation";
import { FIXING } from "@/lib/gaps";
import { CHILDREN } from "@/lib/children";
import { BUY_MORE } from "@/lib/buy-more";
import { NEVER_SOLD } from "@/lib/never-sold";
import { EARNED } from "@/lib/earned";
import { TOGETHER } from "@/lib/together";
import { ACCOUNTANT } from "@/lib/accountant-page";
import { SET_ASIDE } from "@/lib/set-aside";
import { SPENT } from "@/lib/spent";
import { WHERE_KEPT } from "@/lib/where-kept";
import { SELL_PLAN } from "@/lib/sell-plan";
import { CRASHES } from "@/lib/crash-list";
import { HideButton } from "@/components/HideAmounts";
import { useTr } from "@/components/Language";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { NewPortfolio, PortfolioCards, PortfolioSettings } from "@/components/PortfolioForms";
import { Icon } from "@/components/icons";
import { PortfolioPicker, Select } from "@/components/PortfolioPicker";
import { AddToken } from "@/components/TokenSearch";
import { HoldingsTable, NoHoldings, walletName } from "@/components/HoldingsTable";
import { SyncButton, useSync } from "@/components/SyncButton";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Skeleton,
  Total,
} from "@/components/ui";
import { useApi, type AssetPage, type Summary } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import type { Tr } from "@/lib/language";
import { describeView, usePortfolio } from "@/lib/use-portfolio";
import { TOOLS } from "@/lib/tools";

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

  const uses = summary ? describeUses(tr, summary) : null;
  const shown = portfolio ? [portfolio] : (portfolios ?? []);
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
      {summary ? (
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <div className="flex items-center gap-2">
            <Total value={summary.totalUsd} className="text-5xl" />
            <HideButton />
          </div>
          <p className="text-lg font-medium">
            <Change percent={summary.change24hPercent} />
            <span className="text-[0.9375rem] font-normal text-mute"> {tr("in 24 hours")}</span>
          </p>
          {summary.gain && (
            <p className="text-lg font-medium">
              <Change
                percent={summary.gain.gainPercent ?? summary.gain.gainUsd}
                text={`${tr.gain(summary.gain.gainUsd)}${
                  summary.gain.gainPercent === null
                    ? ""
                    : ` (${formatPercent(summary.gain.gainPercent)})`
                }`}
              />
              <span className="text-[0.9375rem] font-normal text-mute">
                {" "}
                {tr(
                  "since you bought{0}",
                  summary.gain.coins < summary.tokenCount &&
                    tr(", for {0} of {1} coins", summary.gain.coins, summary.tokenCount)
                )}
              </span>
            </p>
          )}
          {summary.takenUsd !== null && (
            <p className="text-lg font-medium">
              <Change percent={summary.takenUsd} text={tr.gain(summary.takenUsd)} />
              <span className="text-[0.9375rem] font-normal text-mute">
                {" "}
                {tr("from coins you sold")}
              </span>
            </p>
          )}
          {(summary.gain || summary.takenUsd !== null) && (
            <Link href="/portfolio/compare" className={linkClass}>
              {tr("Compare with Bitcoin")}
            </Link>
          )}
          {summary.totalUsd > 0 && (
            <button onClick={() => setSharing("picture")} className={linkClass}>
              {tr("Make a picture to share")}
            </button>
          )}
          {summary.totalUsd > 0 && (
            <button onClick={() => setSharing("link")} className={linkClass}>
              {tr("Share by private link")}
            </button>
          )}
          {sharing === "picture" && (
            <SharePicture summary={summary} onClose={() => setSharing(null)} />
          )}
          {sharing === "link" && (
            <SharePortfolio portfolio={portfolio} onClose={() => setSharing(null)} />
          )}
          {uses && (
            <p className="w-full text-[0.9375rem] text-mute">
              {uses}{" "}
              {summary.stakedUsd > 0 && (
                <Link href="/guides/what-is-staking" className={linkClass}>
                  {tr("What is staking?")}
                </Link>
              )}
            </p>
          )}
        </div>
      ) : summaryError ? (
        <Notice tone="error">{tr.any(summaryError.message)}</Notice>
      ) : (
        <Skeleton className="h-12 w-64" />
      )}
      {portfolio ? (
        <>
          <PortfolioSettings
            key={portfolio.id}
            portfolio={portfolio}
            isOnly={portfolios?.length === 1}
            sync={sync}
          />
          {!portfolio.isSynced && (
            <AddToken key={`add-${portfolio.id}`} portfolioId={portfolio.id} />
          )}
        </>
      ) : (
        portfolios && <PortfolioCards portfolios={portfolios} totalUsd={summary?.totalUsd} />
      )}
      <section className={`${cardClass} space-y-4 p-4 sm:p-5`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-semibold">{tr("Holdings")}</h2>
          <div className="flex flex-wrap gap-x-5">
            <Link href={CHECKUP} className={`${linkClass} -my-2 py-2`}>
              {tr("Portfolio checkup")}
            </Link>
            <Link href={FIXING} className={`${linkClass} -my-2 py-2`}>
              {tr("What needs fixing?")}
            </Link>
            <Link href={WHERE_KEPT} className={`${linkClass} -my-2 py-2`}>
              {tr("Where are my coins kept?")}
            </Link>
            <Link href={CRASHES} className={`${linkClass} -my-2 py-2`}>
              {tr("What if a crash came?")}
            </Link>
            <Link href={TIMING} className={`${linkClass} -my-2 py-2`}>
              {tr("Did I buy at a good time?")}
            </Link>
            <Link href="/portfolio/targets" className={`${linkClass} -my-2 py-2`}>
              {tr("Target mix")}
            </Link>
            <Link href={BUY_MORE} className={`${linkClass} -my-2 py-2`}>
              {tr("What if I buy more?")}
            </Link>
            <Link href={SELL_PLAN} className={`${linkClass} -my-2 py-2`}>
              {tr("Selling plan")}
            </Link>
            <Link href={SET_ASIDE} className={`${linkClass} -my-2 py-2`}>
              {tr("Money to set aside for taxes")}
            </Link>
            <Link href={ACCOUNTANT} className={`${linkClass} -my-2 py-2`}>
              {tr("A folder for your accountant")}
            </Link>
            <Link href={SPENT} className={`${linkClass} -my-2 py-2`}>
              {tr("What did I spend?")}
            </Link>
            <Link href={NEVER_SOLD} className={`${linkClass} -my-2 py-2`}>
              {tr("What if I had never sold?")}
            </Link>
            <Link href={EARNED} className={`${linkClass} -my-2 py-2`}>
              {tr("What have my coins earned?")}
            </Link>
            <Link href={TOGETHER} className={`${linkClass} -my-2 py-2`}>
              {tr("Do my coins move together?")}
            </Link>
            <Link href={INFLATION} className={`${linkClass} -my-2 py-2`}>
              {tr("Did I beat inflation?")}
            </Link>
            <Link href={LOAN_WATCH} className={`${linkClass} -my-2 py-2`}>
              {tr("Loan watch")}
            </Link>
            <Link href="/portfolio/plan" className={`${linkClass} -my-2 py-2`}>
              {tr("Buying regularly")}
            </Link>
            <Link href="/portfolio/nfts" className={`${linkClass} -my-2 py-2`}>
              {tr("NFTs")}
            </Link>
            <Link href="/portfolio/sell" className={`${linkClass} -my-2 py-2`}>
              {tr("What if I sold today?")}
            </Link>
            <Link href="/portfolio/losses" className={`${linkClass} -my-2 py-2`}>
              {tr("Losses you could use")}
            </Link>
            <Link href="/portfolio/fees" className={`${linkClass} -my-2 py-2`}>
              {tr("Fees paid")}
            </Link>
            <Link href="/portfolio/history" className={`${linkClass} -my-2 py-2`}>
              {tr("Purchases and sales")}
            </Link>
            <Link href="/portfolio/year" className={`${linkClass} -my-2 py-2`}>
              {tr("Year in review")}
            </Link>
            <Link href={FAMILY_SHEET} className={`${linkClass} -my-2 py-2`}>
              {tr("A sheet for your family")}
            </Link>
            <Link href={CHILDREN} className={`${linkClass} -my-2 py-2`}>
              {tr("Crypto for your children")}
            </Link>
            <Link href="/portfolio/notes" className={`${linkClass} -my-2 py-2`}>
              {tr("Notes and reminders")}
            </Link>
            <Link href={TOOLS} className={`${linkClass} -my-2 py-2`}>
              {tr("All tools")}
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            aria-label={tr("Search tokens")}
            placeholder={tr("Filter this list by name, symbol or contract")}
            value={search}
            onChange={(e) => update(setSearch)(e.target.value)}
            className={`${inputClass} sm:flex-1`}
          />
          {sources > 1 && (
            <Select
              aria-label={tr("Where it is")}
              value={walletId}
              onChange={(e) => update(setWalletId)(e.target.value)}
              className="sm:w-48"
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
            className="sm:w-56"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {tr(s.label)}
              </option>
            ))}
          </Select>
        </div>
        {error && !data ? (
          <Notice tone="error">{tr.any(error.message)}</Notice>
        ) : !data ? (
          <div className="h-96 animate-pulse rounded-xl bg-raised" />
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
    </div>
  );
}
