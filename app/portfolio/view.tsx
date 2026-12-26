"use client";

import { useDeferredValue, useState } from "react";
import { NewPortfolio, PortfolioCards, PortfolioSettings } from "@/components/PortfolioForms";
import { PortfolioPicker } from "@/components/PortfolioPicker";
import { AddToken } from "@/components/TokenSearch";
import { HoldingsTable, NoHoldings, walletName } from "@/components/HoldingsTable";
import { SyncButton, useSync } from "@/components/SyncButton";
import { Change, inputClass, Notice, PageHeader, secondaryButton, Skeleton } from "@/components/ui";
import { useApi, type AssetPage, type Summary } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

const SORTS = [
  { value: "valueUsd:desc", label: "Highest value" },
  { value: "valueUsd:asc", label: "Lowest value" },
  { value: "change24h:desc", label: "Biggest gain (24h)" },
  { value: "change24h:asc", label: "Biggest drop (24h)" },
  { value: "name:asc", label: "Name A to Z" },
  { value: "lastUpdated:desc", label: "Recently changed" },
];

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
  const { data: summary } = useApi<Summary>(scoped("/api/dashboard/summary"));

  // Another portfolio starts with everything in it on screen.
  const [shownId, setShownId] = useState(portfolioId);
  if (shownId !== portfolioId) {
    setShownId(portfolioId);
    setSearch("");
    setWalletId("");
    setPage(1);
  }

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
        <button onClick={() => setCreating(!creating)} className={secondaryButton}>
          New portfolio
        </button>
      </PageHeader>
      {creating && <NewPortfolio onClose={() => setCreating(false)} />}
      {listError && <Notice tone="error">{listError.message}</Notice>}
      {notice}

      {summary ? (
        <p className="text-3xl font-bold tabular-nums text-white">
          {formatUsd(summary.totalUsd)}
          <span className="ml-3 text-base font-medium">
            <Change percent={summary.change24hPercent} />
            <span className="text-gray-400"> in 24 hours</span>
          </span>
        </p>
      ) : (
        <Skeleton className="h-9 w-64" />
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
          <select
            aria-label="Where it is"
            value={walletId}
            onChange={(e) => update(setWalletId)(e.target.value)}
            className={`${inputClass} sm:w-48`}
          >
            <option value="">{hasTyped ? "All sources" : "All wallets"}</option>
            {[...wallets].map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            {hasTyped && <option value="typed">Added by hand</option>}
          </select>
        )}
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => update(setSort)(e.target.value)}
          className={`${inputClass} sm:w-52`}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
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
        <div className="flex items-center justify-center gap-3 text-sm text-gray-400">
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
    </div>
  );
}
