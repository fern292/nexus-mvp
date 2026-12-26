"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, errorMessage, type SyncResponse } from "@/lib/client-api";
import { Notice, secondaryButton, Spinner } from "@/components/ui";

/** Reads balances again, for one wallet or all of them, and refreshes whatever is on screen. */
export function useSync() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ tone: "info" | "warning" | "error"; text: string }>();

  const mutation = useMutation({
    mutationFn: (walletId?: string) =>
      api<SyncResponse>("/api/assets/sync", "POST", walletId ? { walletId } : {}),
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
    notice: message ? <Notice tone={message.tone}>{message.text}</Notice> : null,
  };
}

export function SyncButton({
  sync,
  syncing,
}: Pick<ReturnType<typeof useSync>, "sync" | "syncing">) {
  return (
    <button
      onClick={() => sync(undefined)}
      disabled={syncing}
      className={`${secondaryButton} flex items-center gap-2`}
    >
      {syncing && <Spinner />}
      {syncing ? "Syncing..." : "Sync now"}
    </button>
  );
}
