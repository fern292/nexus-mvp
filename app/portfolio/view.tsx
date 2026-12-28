"use client";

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
import { formatGain, formatPercent, formatUsd } from "@/lib/format";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

const SORTS = [
  { value: "valueUsd:desc", label: "Highest value" },
  { value: "valueUsd:asc", label: "Lowest value" },
  { value: "change24h:desc", label: "Biggest gain (24h)" },
  { value: "change24h:asc", label: "Biggest drop (24h)" },
  { value: "name:asc", label: "Name A to Z" },
  { value: "lastUpdated:desc", label: "Recently changed" },
];

/** How much of the total is staked, lent out or owed. Null when nothing is. */
function describeUses({ stakedUsd, lentUsd, owedUsd }: Summary): string | null {
  const parts = [
    stakedUsd > 0 && `${formatUsd(stakedUsd)} is staked`,
    lentUsd > 0 && `${formatUsd(lentUsd)} is lent out`,
  ].filter(Boolean);
  const sentences = [
    parts.length > 0 && `Of what you have, ${parts.join(" and ")}.`,
    owedUsd > 0 && `The ${formatUsd(owedUsd)} you borrowed is already taken off.`,
  ].filter(Boolean);
  return sentences.length > 0 ? sentences.join(" ") : null;
}

export function PortfolioView() {
  const [search, setSearch] = useState("");
  const [walletId, setWalletId] = useState("");
  const [sort, setSort] = useState(SORTS[0].value);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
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

  const uses = summary ? describeUses(summary) : null;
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
      <PageHeader title="Portfolio" subtitle={describeView(portfolio, portfolios?.length)}>
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
        <button onClick={() => setCreating(!creating)} className={primaryButton}>
          <Icon name="plus" />
          New portfolio
        </button>
      </PageHeader>
      {creating && <NewPortfolio onClose={() => setCreating(false)} />}
      {listError && <Notice tone="error">{listError.message}</Notice>}
      {notice}

      {summary ? (
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <Total value={summary.totalUsd} className="text-5xl" />
          <p className="text-lg font-medium">
            <Change percent={summary.change24hPercent} />
            <span className="text-[0.9375rem] font-normal text-mute"> in 24 hours</span>
          </p>
          {summary.gain && (
            <p className="text-lg font-medium">
              <Change
                percent={summary.gain.gainPercent ?? summary.gain.gainUsd}
                text={`${formatGain(summary.gain.gainUsd)}${
                  summary.gain.gainPercent === null
                    ? ""
                    : ` (${formatPercent(summary.gain.gainPercent)})`
                }`}
              />
              <span className="text-[0.9375rem] font-normal text-mute">
                {" "}
                since you bought
                {summary.gain.coins < summary.tokenCount &&
                  `, for ${summary.gain.coins} of ${summary.tokenCount} coins`}
              </span>
            </p>
          )}
          {summary.takenUsd !== null && (
            <p className="text-lg font-medium">
              <Change percent={summary.takenUsd} text={formatGain(summary.takenUsd)} />
              <span className="text-[0.9375rem] font-normal text-mute"> from coins you sold</span>
            </p>
          )}
          {(summary.gain || summary.takenUsd !== null) && (
            <Link href="/portfolio/compare" className={linkClass}>
              Compare with Bitcoin
            </Link>
          )}
          {uses && <p className="w-full text-[0.9375rem] text-mute">{uses}</p>}
        </div>
      ) : summaryError ? (
        <Notice tone="error">{summaryError.message}</Notice>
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
          <h2 className="font-semibold">Holdings</h2>
          <div className="flex flex-wrap gap-x-5">
            <Link href="/portfolio/targets" className={`${linkClass} -my-2 py-2`}>
              Target mix
            </Link>
            <Link href="/portfolio/history" className={`${linkClass} -my-2 py-2`}>
              Purchases and sales
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            aria-label="Search tokens"
            placeholder="Filter this list by name, symbol or contract"
            value={search}
            onChange={(e) => update(setSearch)(e.target.value)}
            className={`${inputClass} sm:flex-1`}
          />
          {sources > 1 && (
            <Select
              aria-label="Where it is"
              value={walletId}
              onChange={(e) => update(setWalletId)(e.target.value)}
              className="sm:w-48"
            >
              <option value="">{hasTyped ? "All sources" : "All wallets"}</option>
              {[...wallets].map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
              {hasTyped && <option value="typed">Added by hand</option>}
            </Select>
          )}
          <Select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => update(setSort)(e.target.value)}
            className="sm:w-56"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        {error && !data ? (
          <Notice tone="error">{error.message}</Notice>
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
              Previous
            </button>
            Page {page} of {data.pagination.totalPages}
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.pagination.totalPages}
              className={secondaryButton}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
