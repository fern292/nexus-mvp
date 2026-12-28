"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AddWalletForm, keptTokens } from "@/components/AddWallet";
import { walletName } from "@/components/HoldingsTable";
import { Icon } from "@/components/icons";
import { SyncBadge } from "@/components/PortfolioPicker";
import type { useSync } from "@/components/SyncButton";
import {
  cardClass,
  Change,
  dangerButton,
  inputClass,
  Notice,
  primaryButton,
  quietButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type Portfolio } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import type { Tr } from "@/lib/language";
import { usePortfolio } from "@/lib/use-portfolio";

/** Ask for a name, for a new portfolio or one that gets another name. */
export function NameForm({
  initial = "",
  action,
  save,
  onClose,
}: {
  initial?: string;
  action: string;
  save: (name: string) => Promise<unknown>;
  onClose: () => void;
}) {
  const tr = useTr();
  const [name, setName] = useState(initial);
  const mutation = useMutation({ mutationFn: () => save(name), onSuccess: onClose });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
      className="space-y-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label={tr("Portfolio name")}
          placeholder={tr("Name, like Long term")}
          autoFocus
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${inputClass} sm:max-w-sm`}
        />
        <div className="flex gap-2">
          <button type="submit" disabled={mutation.isPending} className={primaryButton}>
            {action}
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            {tr("Cancel")}
          </button>
        </div>
      </div>
      {mutation.error && <Notice tone="error">{tr.any(errorMessage(mutation.error))}</Notice>}
    </form>
  );
}

export function NewPortfolio({ onClose }: { onClose: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { choose } = usePortfolio();
  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <div>
        <h2 className="font-semibold text-ink">{tr("New portfolio")}</h2>
        <p className="text-[0.9375rem] text-mute">
          {tr("Then fill it by hand, or sync it with one or more wallets.")}
        </p>
      </div>
      <NameForm
        action={tr("Create")}
        onClose={onClose}
        save={async (name) => {
          const { data } = await api<{ data: { id: string } }>("/api/portfolios", "POST", { name });
          await queryClient.invalidateQueries();
          choose(data.id);
        }}
      />
    </section>
  );
}

function deletionNotes(tr: Tr, { wallets, typedCount }: Portfolio): string {
  const going = wallets.filter((w) => !w.isElsewhere).map(walletName);
  return [
    typedCount === 1 && tr("The token you typed in will be gone."),
    typedCount > 1 && tr("The {0} tokens you typed in will be gone.", typedCount),
    going.length > 0 &&
      tr("Nexus stops following {0}, which no other portfolio has.", tr.list(going)),
    tr("Your alerts stay."),
  ]
    .filter(Boolean)
    .join(" ");
}

type Panel = "add-wallet" | "sync-on" | "sync-off" | "rename" | "delete";

/** What one portfolio is: synced or kept by hand, with its wallets, its name and its end. */
export function PortfolioSettings({
  portfolio,
  isOnly,
  sync,
}: {
  portfolio: Portfolio;
  isOnly: boolean;
  sync: ReturnType<typeof useSync>["sync"];
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { choose } = usePortfolio();
  const [panel, setPanel] = useState<Panel | null>(null);
  const { id, name, isSynced, wallets, typedCount } = portfolio;
  const path = `/api/portfolios/${id}`;

  const setSynced = useMutation({
    mutationFn: (on: boolean) => api(path, "PUT", { isSynced: on }),
    onSuccess: async (_, on) => {
      setPanel(null);
      await queryClient.invalidateQueries();
      if (on) sync({ portfolioId: id });
    },
  });
  const removeWallet = useMutation({
    mutationFn: (walletId: string) => api(`/api/wallets/${walletId}?portfolioId=${id}`, "DELETE"),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const remove = useMutation({
    mutationFn: () => api(path, "DELETE"),
    onSuccess: async () => {
      choose();
      await queryClient.invalidateQueries();
    },
  });

  const toggle = (next: Panel) => setPanel(panel === next ? null : next);
  const error = setSynced.error ?? removeWallet.error ?? remove.error;

  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <SyncBadge isSynced={isSynced} />
          <p className="text-[0.9375rem] text-soft">
            {isSynced
              ? tr("This portfolio shows the real tokens and amounts in its wallets.")
              : tr(
                  "You set the tokens and amounts here. What your wallets hold never changes them."
                )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {isSynced ? (
            <>
              <button onClick={() => toggle("add-wallet")} className={secondaryButton}>
                <Icon name="plus" />
                {tr("Add wallet")}
              </button>
              <button onClick={() => toggle("sync-off")} className={secondaryButton}>
                {tr("Turn sync off")}
              </button>
            </>
          ) : (
            <button
              onClick={() => toggle(wallets.length > 0 ? "sync-on" : "add-wallet")}
              className={secondaryButton}
            >
              <Icon name="sync" />
              {tr("Sync with a wallet")}
            </button>
          )}
        </div>
      </div>
      {isSynced && (
        <ul className="divide-y divide-line border-t border-line pt-1">
          {wallets.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between gap-3 py-2 text-[0.9375rem]"
            >
              <span className="min-w-0 truncate text-ink">{walletName(w)}</span>
              <span className="flex shrink-0 items-center gap-4">
                <span className="tabular-nums text-soft">{formatUsd(w.valueUsd)}</span>
                <button
                  onClick={() => removeWallet.mutate(w.id)}
                  disabled={removeWallet.isPending}
                  aria-label={tr("Take {0} out of {1}", walletName(w), name)}
                  className={quietButton}
                >
                  {tr("Take out")}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {panel === "add-wallet" && (
        <div className="border-t border-line pt-4">
          <AddWalletForm portfolio={portfolio} onDone={() => setPanel(null)} />
        </div>
      )}
      {panel === "sync-on" && (
        <div className="space-y-3 border-t border-line pt-4">
          <p className="text-[0.9375rem] text-soft">
            {tr(
              "{0} will show what {1} really {2}, instead of the amounts you typed in.{3}",
              name,
              tr.list(wallets.map(walletName)),
              wallets.length === 1 ? tr("holds") : tr("hold"),
              keptTokens(tr, typedCount)
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSynced.mutate(true)}
              disabled={setSynced.isPending}
              className={primaryButton}
            >
              {tr("Turn sync on")}
            </button>
            <button onClick={() => setPanel("add-wallet")} className={secondaryButton}>
              {tr("Use another wallet too")}
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              {tr("Not now")}
            </button>
          </div>
        </div>
      )}
      {panel === "sync-off" && (
        <div className="space-y-3 border-t border-line pt-4">
          <p className="text-[0.9375rem] text-soft">
            {tr(
              "{0} It remembers its wallets, so you can turn sync back on.",
              typedCount > 0
                ? tr(
                    "{0} will show the {1} you typed in again.",
                    name,
                    typedCount === 1 ? tr("token") : tr("{0} tokens", typedCount)
                  )
                : tr("{0} will start empty, and you add the tokens and amounts yourself.", name)
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSynced.mutate(false)}
              disabled={setSynced.isPending}
              className={primaryButton}
            >
              {tr("Keep it by hand")}
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              {tr("Stay synced")}
            </button>
          </div>
        </div>
      )}
      <div className="flex gap-4 border-t border-line pt-3">
        <button onClick={() => toggle("rename")} className={quietButton}>
          {tr("Rename")}
        </button>
        {!isOnly && (
          <button onClick={() => toggle("delete")} className={quietButton}>
            {tr("Delete portfolio")}
          </button>
        )}
      </div>
      {panel === "rename" && (
        <NameForm
          initial={name}
          action={tr("Save")}
          onClose={() => setPanel(null)}
          save={async (value) => {
            await api(path, "PUT", { name: value });
            await queryClient.invalidateQueries();
          }}
        />
      )}
      {panel === "delete" && (
        <div className="space-y-3">
          <p className="text-[0.9375rem] text-soft">
            {tr("Delete {0}? {1}", name, deletionNotes(tr, portfolio))}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
              className={dangerButton}
            >
              {remove.isPending ? tr("Deleting...") : tr("Delete {0}", name)}
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              {tr("Keep it")}
            </button>
          </div>
        </div>
      )}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
    </section>
  );
}

/** One portfolio: its name, its worth and where its amounts come from. Press it to open it. */
export function PortfolioButton({
  portfolio: p,
  isCurrent = false,
}: {
  portfolio: Portfolio;
  isCurrent?: boolean;
}) {
  const tr = useTr();
  const { choose } = usePortfolio();
  return (
    <button
      onClick={() => choose(isCurrent ? undefined : p.id)}
      aria-pressed={isCurrent}
      className={`${cardClass} w-full p-5 text-left transition-colors hover:bg-raised ${
        isCurrent ? "ring-2 ring-inset ring-accent" : ""
      }`}
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="max-w-full truncate font-semibold">{p.name}</span>
        <span className="text-[0.9375rem] font-medium">
          <Change percent={p.change24hPercent} />
        </span>
      </span>
      <span className="mb-1 block text-2xl font-medium tabular-nums">{formatUsd(p.totalUsd)}</span>
      <SyncBadge
        isSynced={p.isSynced}
        detail={p.tokenCount === 1 ? tr("1 token") : tr("{0} tokens", p.tokenCount)}
      />
    </button>
  );
}

/** Every portfolio side by side. */
export function PortfolioCards({
  portfolios,
  totalUsd,
}: {
  portfolios: Portfolio[];
  totalUsd?: number;
}) {
  const tr = useTr();
  const sum = portfolios.reduce((total, p) => total + p.totalUsd, 0);
  const overlaps = totalUsd !== undefined && sum - totalUsd > 0.01;
  return (
    <div className="space-y-2">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {portfolios.map((p) => (
          <li key={p.id}>
            <PortfolioButton portfolio={p} />
          </li>
        ))}
      </ul>
      {overlaps && (
        <p className="text-[0.9375rem] text-mute">
          {tr("A wallet in more than one portfolio counts once in the total.")}
        </p>
      )}
    </div>
  );
}
