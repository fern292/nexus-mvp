"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Alert } from "@/lib/alert-text";
import { api, useApi, type MarketCoin, type MarketPick } from "@/lib/client-api";

export const PICKS = "/api/market/picks";

/** Where a coin's own page is. */
export const coinPath = (coin: Pick<MarketCoin, "id" | "contract">) =>
  `/market/${encodeURIComponent(coin.id ?? coin.contract)}`;

/** What the visitor watches, added and set alerts on, for every page with coins of the market. */
export function useMarketPicks() {
  const queryClient = useQueryClient();
  const picks = useApi<{ data: MarketPick[] }>(PICKS);
  const alerts = useApi<{ data: Alert[] }>("/api/alerts");

  const onSuccess = () => queryClient.invalidateQueries({ queryKey: [PICKS] });
  const watch = useMutation({
    mutationFn: (body: { contract: string; isWatched: boolean }) => api(PICKS, "PUT", body),
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: (contract: string) =>
      api(`${PICKS}?contract=${encodeURIComponent(contract)}`, "DELETE"),
    onSuccess,
  });

  const byContract = useMemo(
    () => new Map(picks.data?.data.map((p) => [p.contract, p])),
    [picks.data]
  );
  const alertCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { contract } of alerts.data?.data ?? []) {
      if (contract) counts.set(contract, (counts.get(contract) ?? 0) + 1);
    }
    return counts;
  }, [alerts.data]);

  return {
    isReady: Boolean(picks.data),
    byContract,
    alertCounts,
    watch,
    remove,
    error: watch.error ?? remove.error,
  };
}
