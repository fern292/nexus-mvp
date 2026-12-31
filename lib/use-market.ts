"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useMemo } from "react";
import { type Alert, isAboutFee } from "@/lib/alert-text";
import { api, useApi, type CoinPage, type MarketCoin, type MarketPick } from "@/lib/client-api";
import { every } from "@/lib/in-use";

export const PICKS = "/api/market/picks";

/** Where a coin's own page is. */
export const coinPath = (coin: Pick<MarketCoin, "id" | "contract">) =>
  `/market/${encodeURIComponent(coin.id ?? coin.contract)}`;

/** What the visitor watches, added and set alerts on, for every page with coins of the market. */
export function useMarketPicks() {
  const queryClient = useQueryClient();
  const isSignedIn = useSession().status === "authenticated";
  const picks = useApi<{ data: MarketPick[] }>(PICKS, isSignedIn);
  const alerts = useApi<{ data: Alert[] }>("/api/alerts", isSignedIn);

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
    for (const { type, contract } of alerts.data?.data ?? []) {
      // One about a fee names the coin it is paid in, and doesn't watch it.
      if (contract && !isAboutFee(type)) counts.set(contract, (counts.get(contract) ?? 0) + 1);
    }
    return counts;
  }, [alerts.data]);

  return {
    isReady: !isSignedIn || Boolean(picks.data),
    byContract,
    alertCounts,
    watch,
    remove,
    error: watch.error ?? remove.error,
  };
}

/** What is known about one coin now. */
export function useCoin(key: string) {
  return useQuery({
    queryKey: ["/api/market/coins", key],
    queryFn: () => api<{ data: CoinPage }>(`/api/market/coins/${encodeURIComponent(key)}`),
    refetchInterval: every(2 * 60_000),
  });
}
