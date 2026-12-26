"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AddWalletForm, keptTokens } from "@/components/AddWallet";
import { walletName } from "@/components/HoldingsTable";
import { SyncBadge } from "@/components/PortfolioPicker";
import type { useSync } from "@/components/SyncButton";
import {
  cardClass,
  Change,
  dangerButton,
  inputClass,
  Notice,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type Portfolio } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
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
          aria-label="Portfolio name"
          placeholder="Name, like Long term"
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
            Cancel
          </button>
        </div>
      </div>
      {mutation.error && <Notice tone="error">{errorMessage(mutation.error)}</Notice>}
    </form>
  );
}

export function NewPortfolio({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { choose } = usePortfolio();
  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <div>
        <h2 className="font-semibold text-white">New portfolio</h2>
        <p className="text-sm text-gray-400">
          Then fill it by hand, or sync it with one or more wallets.
        </p>
      </div>
      <NameForm
        action="Create"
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

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function joinNames(names: string[]) {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function deletionNotes({ wallets, typedCount }: Portfolio): string {
  const going = wallets.filter((w) => !w.isElsewhere).map(walletName);
  return [
    typedCount > 0 &&
      `The ${typedCount === 1 ? "token" : `${typedCount} tokens`} you typed in will be gone.`,
    going.length > 0 && `Nexus stops following ${joinNames(going)}, which no other portfolio has.`,
    "Alerts stay for tokens you still have in another portfolio.",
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
  const quietButton = "text-sm text-gray-400 hover:text-white";
  const error = setSynced.error ?? removeWallet.error ?? remove.error;

  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <SyncBadge isSynced={isSynced} />
          <p className="text-sm text-gray-300">
            {isSynced
              ? "This portfolio shows the real tokens and amounts in its wallets."
              : "You set the tokens and amounts here. What your wallets hold never changes them."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {isSynced ? (
            <>
              <button onClick={() => toggle("add-wallet")} className={secondaryButton}>
                Add wallet
              </button>
              <button onClick={() => toggle("sync-off")} className={secondaryButton}>
                Turn sync off
              </button>
            </>
          ) : (
            <button
              onClick={() => toggle(wallets.length > 0 ? "sync-on" : "add-wallet")}
              className={secondaryButton}
            >
              Sync with a wallet
            </button>
          )}
        </div>
      </div>

      {isSynced && (
        <ul className="divide-y divide-gray-800/70 border-t border-gray-800 pt-1">
          {wallets.map((w) => (
            <li key={w.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 truncate text-white">{walletName(w)}</span>
              <span className="flex shrink-0 items-center gap-4">
                <span className="tabular-nums text-gray-300">{formatUsd(w.valueUsd)}</span>
                <button
                  onClick={() => removeWallet.mutate(w.id)}
                  disabled={removeWallet.isPending}
                  aria-label={`Take ${walletName(w)} out of ${name}`}
                  className={quietButton}
                >
                  Take out
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {panel === "add-wallet" && (
        <div className="border-t border-gray-800 pt-4">
          <AddWalletForm portfolio={portfolio} onDone={() => setPanel(null)} />
        </div>
      )}
      {panel === "sync-on" && (
        <div className="space-y-3 border-t border-gray-800 pt-4">
          <p className="text-sm text-gray-300">
            {name} will show what {joinNames(wallets.map(walletName))} really{" "}
            {wallets.length === 1 ? "holds" : "hold"}, instead of the amounts you typed in.
            {keptTokens(typedCount)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSynced.mutate(true)}
              disabled={setSynced.isPending}
              className={primaryButton}
            >
              Turn sync on
            </button>
            <button onClick={() => setPanel("add-wallet")} className={secondaryButton}>
              Use another wallet too
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              Not now
            </button>
          </div>
        </div>
      )}
      {panel === "sync-off" && (
        <div className="space-y-3 border-t border-gray-800 pt-4">
          <p className="text-sm text-gray-300">
            {typedCount > 0
              ? `${name} will show the ${typedCount === 1 ? "token" : `${typedCount} tokens`} you typed in again.`
              : `${name} will start empty, and you add the tokens and amounts yourself.`}{" "}
            It remembers its wallets, so you can turn sync back on.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSynced.mutate(false)}
              disabled={setSynced.isPending}
              className={primaryButton}
            >
              Keep it by hand
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              Stay synced
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-4 border-t border-gray-800 pt-3">
        <button onClick={() => toggle("rename")} className={quietButton}>
          Rename
        </button>
        {!isOnly && (
          <button onClick={() => toggle("delete")} className={quietButton}>
            Delete portfolio
          </button>
        )}
      </div>
      {panel === "rename" && (
        <NameForm
          initial={name}
          action="Save"
          onClose={() => setPanel(null)}
          save={async (value) => {
            await api(path, "PUT", { name: value });
            await queryClient.invalidateQueries();
          }}
        />
      )}
      {panel === "delete" && (
        <div className="space-y-3">
          <p className="text-sm text-gray-300">
            Delete {name}? {deletionNotes(portfolio)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
              className={dangerButton}
            >
              {remove.isPending ? "Deleting..." : `Delete ${name}`}
            </button>
            <button onClick={() => setPanel(null)} className={secondaryButton}>
              Keep it
            </button>
          </div>
        </div>
      )}
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
    </section>
  );
}

/** Every portfolio side by side. Press one to open it. */
export function PortfolioCards({
  portfolios,
  totalUsd,
}: {
  portfolios: Portfolio[];
  totalUsd?: number;
}) {
  const { choose } = usePortfolio();
  const sum = portfolios.reduce((total, p) => total + p.totalUsd, 0);
  const overlaps = totalUsd !== undefined && sum - totalUsd > 0.01;
  return (
    <div className="space-y-2">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {portfolios.map((p) => (
          <li key={p.id}>
            <button
              onClick={() => choose(p.id)}
              className={`${cardClass} w-full p-4 text-left transition-colors hover:border-gray-600`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-white">{p.name}</span>
                <SyncBadge isSynced={p.isSynced} />
              </span>
              <span className="mt-2 block text-xl font-bold tabular-nums text-white">
                {formatUsd(p.totalUsd)}
              </span>
              <span className="mt-1 block text-sm text-gray-400">
                <Change percent={p.change24hPercent} /> · {plural(p.tokenCount, "token")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {overlaps && (
        <p className="text-sm text-gray-400">
          A wallet in more than one portfolio counts once in the total.
        </p>
      )}
    </div>
  );
}
