import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/client-api";
import type { Permission, Permissions } from "@/lib/permissions";

/** Looked up once and not again every minute: it means reading everything a wallet ever did. */
export const askPermissions = (walletId: string) =>
  queryOptions({
    queryKey: [`/api/wallets/${walletId}/permissions`],
    queryFn: () => api<{ data: Permissions }>(`/api/wallets/${walletId}/permissions`),
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  });

/** Whether every network was read, from the first day on. Only then is "nobody" the truth. */
export const isWhole = (found: Pick<Permissions, "since" | "unread">) =>
  found.since === null && found.unread.length === 0;

/** Whether someone should look at it now: there is something to take, or a person may take it. */
export const isUrgent = (p: Pick<Permission, "atRiskUsd" | "isPerson" | "isCollection">) =>
  p.atRiskUsd > 0 || p.isPerson || p.isCollection;
