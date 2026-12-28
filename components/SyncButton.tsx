"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { api, errorMessage, type SyncResponse } from "@/lib/client-api";
import { Notice, secondaryButton, Spinner } from "@/components/ui";
import { usePortfolio } from "@/lib/use-portfolio";

type Target = { walletId: string } | { portfolioId: string } | undefined;

/** Reads balances again, for a wallet, a portfolio or everything, and refreshes the screen. */
export function useSync() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ tone: "info" | "warning" | "error"; text: string }>();

  const mutation = useMutation({
    mutationFn: (target: Target) => api<SyncResponse>("/api/assets/sync", "POST", target ?? {}),
    onMutate: () => setMessage(undefined),
    onSuccess: async ({ results }) => {
      const failed = results.find((r) => r.status === "error");
      const note = results.find((r) => r.message);
      if (failed) setMessage({ tone: "error", text: failed.message ?? "Sync failed" });
      else if (note?.status === "success") setMessage({ tone: "warning", text: note.message! });
      else if (results.every((r) => r.status === "skipped")) {
        setMessage({ tone: "info", text: "Already up to date. You can sync every 30 seconds." });
      } else setMessage({ tone: "info", text: "Balances and prices are up to date." });
      await queryClient.invalidateQueries();
    },
    onError: (err) => setMessage({ tone: "error", text: errorMessage(err) }),
  });

  return {
    sync: mutation.mutate,
    syncing: mutation.isPending,
    notice: message ? <Notice tone={message.tone}>{tr.any(message.text)}</Notice> : null,
  };
}

/** Reads the wallets on screen again. Amounts typed in by hand have nothing to sync. */
export function SyncButton({
  sync,
  syncing,
}: Pick<ReturnType<typeof useSync>, "sync" | "syncing">) {
  const tr = useTr();
  const { portfolios, portfolio } = usePortfolio();
  const shown = portfolio ? [portfolio] : (portfolios ?? []);
  if (!shown.some((p) => p.isSynced)) return null;
  return (
    <button
      onClick={() => sync(portfolio ? { portfolioId: portfolio.id } : undefined)}
      disabled={syncing}
      className={secondaryButton}
    >
      {syncing ? <Spinner /> : <Icon name="sync" />}
      {syncing ? tr("Syncing...") : tr("Sync now")}
    </button>
  );
}
