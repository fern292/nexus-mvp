"use client";

import { useDeferredValue, useState } from "react";
import { HoldingsTable, NoHoldings, walletName } from "@/components/HoldingsTable";
import { SyncButton, useSync } from "@/components/SyncButton";
import { Change, inputClass, Notice, PageHeader, secondaryButton, Skeleton } from "@/components/ui";
import { useApi, type AssetPage, type Summary, type Wallet } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";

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
  const deferredSearch = useDeferredValue(search.trim());
  const { sync, syncing, notice } = useSync();

  const [field, order] = sort.split(":");
  const params = new URLSearchParams({ sort: field, order, page: String(page), limit: "25" });
  if (deferredSearch) params.set("search", deferredSearch);
  if (walletId) params.set("walletId", walletId);

  const { data, error } = useApi<AssetPage>(`/api/assets?${params}`);
  const { data: summary } = useApi<Summary>("/api/dashboard/summary");
  const { data: wallets } = useApi<{ data: Wallet[] }>("/api/wallets");

  /** Any change to the filters starts again from the first page. */
  const update = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Portfolio" subtitle="Every token across your wallets">
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search tokens"
          placeholder="Search by name, symbol or contract"
          value={search}
          onChange={(e) => update(setSearch)(e.target.value)}
          className={`${inputClass} sm:flex-1`}
        />
        {wallets && wallets.data.length > 1 && (
          <select
            aria-label="Wallet"
            value={walletId}
            onChange={(e) => update(setWalletId)(e.target.value)}
            className={`${inputClass} sm:w-48`}
          >
            <option value="">All wallets</option>
            {wallets.data.map((w) => (
              <option key={w.id} value={w.id}>
                {walletName(w)}
              </option>
            ))}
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
        <NoHoldings filtered={Boolean(deferredSearch || walletId)} />
      ) : (
        <HoldingsTable assets={data.data} totalUsd={summary?.totalUsd ?? 0} />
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
