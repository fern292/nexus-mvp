"use client";

import { HideButton } from "@/components/HideAmounts";
import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { WalletSwitches } from "@/components/WalletSwitches";
import { ImportTrades } from "@/components/ImportTrades";
import { AddWalletForm } from "@/components/AddWallet";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Select } from "@/components/PortfolioPicker";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { useSync } from "@/components/SyncButton";
import {
  cardClass,
  linkClass,
  dangerButton,
  Notice,
  PageHeader,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { looksLikeWalletKey } from "@/lib/key-text";
import { usePortfolio } from "@/lib/use-portfolio";

/** The chart is only fetched by those who want to see it. */
const WalletHistory = dynamic(
  () => import("@/components/ValueHistory").then((m) => m.WalletHistory),
  { loading: () => <div className="mx-2 h-60 animate-pulse rounded-xl bg-raised" /> }
);

const Permissions = dynamic(() => import("@/components/Permissions").then((m) => m.Permissions), {
  loading: () => <div className="h-24 animate-pulse rounded-xl bg-raised" />,
});

/** Pick a portfolio, then the wallet it should sync with. */
function AddWallet() {
  const tr = useTr();
  const { portfolios, portfolio, error } = usePortfolio();
  const [pickedId, setPickedId] = useState("");
  if (error) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  if (!portfolios) return <Skeleton className="h-40" />;
  const target = portfolios.find((p) => p.id === pickedId) ?? portfolio ?? portfolios[0];
  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <h2 className="text-lg font-semibold text-ink">{tr("Add a wallet")}</h2>
      {portfolios.length > 1 && (
        <label className="flex flex-col gap-2 text-[0.9375rem] text-soft sm:flex-row sm:items-center">
          {tr("Portfolio")}
          <Select
            value={target.id}
            onChange={(e) => setPickedId(e.target.value)}
            className="sm:w-64"
          >
            {portfolios.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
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
  const tr = useTr();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  /** What is open below the wallet. One at a time, as both are long on a phone. */
  const [open, setOpen] = useState<"value" | "permissions" | null>(null);
  const toggle = (part: "value" | "permissions") => setOpen(open === part ? null : part);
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
          <p className="flex flex-wrap items-center gap-2 text-lg font-semibold text-ink">
            {name ?? formatAddress(wallet.address)}
            <span className="rounded-lg bg-raised px-2 py-0.5 text-sm font-normal text-soft">
              {wallet.isPrimary ? tr("Signs in") : tr("Watching")}
            </span>
            {wallet.network && (
              <span className="rounded-lg bg-raised px-2 py-0.5 text-sm font-normal text-soft">
                {wallet.network}
              </span>
            )}
          </p>
          {looksLikeWalletKey(wallet.address) ? (
            // Not written out, as it shows everything in the wallet to whoever copies it.
            <p className="text-sm text-mute">{tr("The whole wallet, with all its addresses")}</p>
          ) : (
            <p className="truncate font-mono text-sm text-mute" title={wallet.address}>
              {wallet.address}
            </p>
          )}
          <p className="mt-1 text-sm text-mute">
            {tr(
              "In {0} · {1}",
              wallet.portfolios
                .map((p) => (p.isSynced ? p.name : tr("{0} (sync off)", p.name)))
                .join(", "),
              !isSynced
                ? tr("Not read while sync is off")
                : wallet.lastSyncedAt
                  ? tr("Synced {0}", tr.ago(wallet.lastSyncedAt))
                  : tr("Not synced yet")
            )}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          <div className="sm:text-right">
            <p className="text-xl font-medium tabular-nums text-ink">{tr.usd(wallet.valueUsd)}</p>
            <p className="text-sm text-mute">
              {wallet.tokenCount} {wallet.tokenCount === 1 ? tr("token") : tr("tokens")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            {wallet.hasHistory && (
              <ImportTrades
                wallet={{
                  id: wallet.id,
                  name: name ?? formatAddress(wallet.address),
                  network: wallet.network,
                }}
              />
            )}
            {isSynced && (
              <button
                onClick={() => toggle("value")}
                aria-expanded={open === "value"}
                className={secondaryButton}
              >
                {tr("Value over time")}
              </button>
            )}
            {wallet.hasPermissions && (
              <button
                onClick={() => toggle("permissions")}
                aria-expanded={open === "permissions"}
                className={secondaryButton}
              >
                {tr("Permissions")}
              </button>
            )}
            {isSynced && (
              <button onClick={onSync} disabled={syncing} className={secondaryButton}>
                {syncing ? tr("Syncing...") : tr("Sync")}
              </button>
            )}
            <button onClick={() => setConfirming(true)} className={secondaryButton}>
              {tr("Remove")}
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div className="mt-4 border-t border-line pt-4">
          {open === "value" ? (
            <WalletHistory id={wallet.id} />
          ) : (
            <Permissions id={wallet.id} address={wallet.address} />
          )}
        </div>
      )}
      {isSynced && <WalletSwitches wallet={wallet} />}
      {confirming && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-[0.9375rem]">
          <span className="text-soft">
            {tr(
              "Stop following this wallet? It leaves every portfolio. Your alerts stay.{0}",
              wallet.isPrimary && tr(" You can still sign in with it.")
            )}
          </span>
          <button
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            className={dangerButton}
          >
            {remove.isPending ? tr("Removing...") : tr("Remove wallet")}
          </button>
          <button onClick={() => setConfirming(false)} className={secondaryButton}>
            {tr("Keep it")}
          </button>
        </div>
      )}
      {remove.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(remove.error))}</Notice>
        </div>
      )}
      {wallet.syncError && (
        <div className="mt-3">
          <Notice tone="warning">{tr.any(wallet.syncError)}</Notice>
        </div>
      )}
    </li>
  );
}

export function WalletsView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const { sync, syncing, notice } = useSync();
  const [target, setTarget] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Wallets")}
        subtitle={tr("The real wallets your portfolios can sync with")}
      >
        {data?.data.some((w) => w.hasPermissions) && (
          <Link href={ALL_PERMISSIONS} className={linkClass}>
            {tr("Which apps can still move my coins?")}
          </Link>
        )}
        <HideButton />
      </PageHeader>
      <AddWallet />
      {notice}
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !data ? (
        <Skeleton className="h-28" />
      ) : data.data.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">
          {tr("No wallets yet. Your portfolios work without one, with amounts you type in.")}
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
