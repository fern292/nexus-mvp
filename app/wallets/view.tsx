"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useSync } from "@/components/SyncButton";
import {
  cardClass,
  inputClass,
  Notice,
  PageHeader,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi, type Wallet } from "@/lib/client-api";
import { formatAddress, formatRelativeTime, formatUsd } from "@/lib/format";

function AddWallet() {
  const queryClient = useQueryClient();
  const [address, setAddress] = useState("");
  const [label, setLabel] = useState("");

  const add = useMutation({
    mutationFn: () =>
      api<{ sync: { status: string; message?: string } }>("/api/wallets", "POST", {
        address,
        label,
      }),
    onSuccess: async () => {
      setAddress("");
      setLabel("");
      await queryClient.invalidateQueries();
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add.mutate();
      }}
      className={`${cardClass} space-y-3 p-5`}
    >
      <div>
        <h2 className="font-semibold text-white">Follow another wallet</h2>
        <p className="text-sm text-gray-400">
          Paste any Ethereum address. Balances are public, so nothing needs signing.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Address or ENS name"
          placeholder="0x... or name.eth"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          autoComplete="off"
          spellCheck={false}
          className={`${inputClass} font-mono sm:flex-[2]`}
        />
        <input
          aria-label="Name (optional)"
          placeholder="Name (optional)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={40}
          className={`${inputClass} sm:flex-1`}
        />
        <button type="submit" disabled={add.isPending} className={primaryButton}>
          {add.isPending ? "Adding..." : "Add wallet"}
        </button>
      </div>
      {add.error && <Notice tone="error">{errorMessage(add.error)}</Notice>}
      {add.data?.sync.message && <Notice tone="warning">{add.data.sync.message}</Notice>}
    </form>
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
            {wallet.lastSyncedAt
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
            <button onClick={onSync} disabled={syncing} className={secondaryButton}>
              {syncing ? "Syncing..." : "Sync"}
            </button>
            {!wallet.isPrimary && (
              <button onClick={() => setConfirming(true)} className={secondaryButton}>
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {confirming && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-4 text-sm">
          <span className="text-gray-300">
            Stop following this wallet? Alerts on its tokens go too.
          </span>
          <button
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-500 disabled:opacity-60"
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
  const { data: session } = useSession();
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const { sync, syncing, notice } = useSync();
  const [target, setTarget] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Wallets" subtitle="The wallets that make up your portfolio" />
      {session?.user.isDemo ? (
        <Notice tone="info">
          Adding wallets is off in the demo. Connect your own wallet to follow real ones.
        </Notice>
      ) : (
        <AddWallet />
      )}
      {notice}
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-28" />
      ) : (
        <ul className="space-y-3">
          {data.data.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              syncing={syncing && target === wallet.id}
              onSync={() => {
                setTarget(wallet.id);
                sync(wallet.id);
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
