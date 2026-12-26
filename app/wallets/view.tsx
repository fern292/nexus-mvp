"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AddWalletForm } from "@/components/AddWallet";
import { useSync } from "@/components/SyncButton";
import {
  cardClass,
  dangerButton,
  inputClass,
  Notice,
  PageHeader,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi, type Wallet } from "@/lib/client-api";
import { formatAddress, formatRelativeTime, formatUsd } from "@/lib/format";
import { usePortfolio } from "@/lib/use-portfolio";

/** Pick a portfolio, then the wallet it should sync with. */
function AddWallet() {
  const { portfolios, portfolio } = usePortfolio();
  const [pickedId, setPickedId] = useState("");
  if (!portfolios) return <Skeleton className="h-40" />;
  const target = portfolios.find((p) => p.id === pickedId) ?? portfolio ?? portfolios[0];
  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <h2 className="font-semibold text-white">Add a wallet</h2>
      {portfolios.length > 1 && (
        <label className="flex flex-col gap-2 text-sm text-gray-300 sm:flex-row sm:items-center">
          Portfolio
          <select
            value={target.id}
            onChange={(e) => setPickedId(e.target.value)}
            className={`${inputClass} sm:w-64`}
          >
            {portfolios.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <AddWalletForm key={target.id} portfolio={target} />
    </section>
  );
}

function WalletCard({
  wallet,
  onSync,
  syncing,
}: {
  wallet: Wallet;
  onSync: () => void;
  syncing: boolean;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: () => api(`/api/wallets/${wallet.id}`, "DELETE"),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const name = wallet.label || wallet.ensName;
  const isSynced = wallet.portfolios.some((p) => p.isSynced);

  return (
    <li className={`${cardClass} p-5`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-medium text-white">
            {name ?? formatAddress(wallet.address)}
            <span
              className={`rounded px-2 py-0.5 text-xs font-normal ${
                wallet.isPrimary ? "bg-indigo-900/60 text-indigo-200" : "bg-gray-800 text-gray-300"
              }`}
            >
              {wallet.isPrimary ? "Signs in" : "Watching"}
            </span>
          </p>
          <p className="truncate font-mono text-xs text-gray-400" title={wallet.address}>
            {wallet.address}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            In{" "}
            {wallet.portfolios
              .map((p) => (p.isSynced ? p.name : `${p.name} (sync off)`))
              .join(", ")}{" "}
            ·{" "}
            {!isSynced
              ? "Not read while sync is off"
              : wallet.lastSyncedAt
                ? `Synced ${formatRelativeTime(wallet.lastSyncedAt)}`
                : "Not synced yet"}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <div className="sm:text-right">
            <p className="font-semibold tabular-nums text-white">{formatUsd(wallet.valueUsd)}</p>
            <p className="text-xs text-gray-400">
              {wallet.tokenCount} {wallet.tokenCount === 1 ? "token" : "tokens"}
            </p>
          </div>
          <div className="flex gap-2">
            {isSynced && (
              <button onClick={onSync} disabled={syncing} className={secondaryButton}>
                {syncing ? "Syncing..." : "Sync"}
              </button>
            )}
            <button onClick={() => setConfirming(true)} className={secondaryButton}>
              Remove
            </button>
          </div>
        </div>
      </div>

      {confirming && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-4 text-sm">
          <span className="text-gray-300">
            Stop following this wallet? It leaves every portfolio, along with alerts on tokens you
            have nowhere else.{wallet.isPrimary && " You can still sign in with it."}
          </span>
          <button
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            className={dangerButton}
          >
            {remove.isPending ? "Removing..." : "Remove wallet"}
          </button>
          <button onClick={() => setConfirming(false)} className={secondaryButton}>
            Keep it
          </button>
        </div>
      )}
      {remove.error && (
        <div className="mt-3">
          <Notice tone="error">{errorMessage(remove.error)}</Notice>
        </div>
      )}
      {wallet.syncError && (
        <div className="mt-3">
          <Notice tone="warning">{wallet.syncError}</Notice>
        </div>
      )}
    </li>
  );
}

export function WalletsView() {
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const { sync, syncing, notice } = useSync();
  const [target, setTarget] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Wallets" subtitle="The real wallets your portfolios can sync with" />
      <AddWallet />
      {notice}
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-28" />
      ) : data.data.length === 0 ? (
        <p className="text-sm text-gray-400">
          No wallets yet. Your portfolios work without one, with amounts you type in.
        </p>
      ) : (
        <ul className="space-y-3">
          {data.data.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              syncing={syncing && target === wallet.id}
              onSync={() => {
                setTarget(wallet.id);
                sync({ walletId: wallet.id });
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
