"use client";

import { useSession } from "next-auth/react";
import { useSyncExternalStore } from "react";
import { useApi, type Portfolio } from "@/lib/client-api";

// The portfolio someone is looking at stays the same from page to page and visit to visit.
const KEY = "nexus:portfolio";
const listeners = new Set<() => void>();
let current: string | null = null;

function read(): string {
  if (current === null) {
    try {
      current = localStorage.getItem(KEY) ?? "";
    } catch {
      current = "";
    }
  }
  return current;
}

function write(value: string) {
  current = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Storage can be off. The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The portfolio being looked at. `portfolio` is undefined for all of them together. */
export function usePortfolio() {
  const { data: session } = useSession();
  const prefix = `${session?.user.id ?? ""}:`;
  const stored = useSyncExternalStore(subscribe, read, () => "");
  const { data, error } = useApi<{ data: Portfolio[] }>("/api/portfolios");

  const portfolios = data?.data;
  const wanted = stored.startsWith(prefix) ? stored.slice(prefix.length) : "";
  const portfolio =
    portfolios?.length === 1 ? portfolios[0] : portfolios?.find((p) => p.id === wanted);
  const portfolioId = portfolios ? portfolio?.id : wanted || undefined;

  return {
    portfolios,
    portfolio,
    portfolioId,
    error: data ? null : error,
    /** Look at one portfolio, or at all of them. */
    choose: (id?: string) => write(`${prefix}${id ?? ""}`),
    /** Narrow an API path to the portfolio being looked at. */
    scoped: (path: string) =>
      portfolioId ? `${path}${path.includes("?") ? "&" : "?"}portfolioId=${portfolioId}` : path,
  };
}

/** What is on screen, and whether its amounts are typed in or come from wallets. */
export function describeView(portfolio?: Portfolio, count = 0): string {
  if (!portfolio) return count > 1 ? `Everything in your ${count} portfolios` : "Your portfolio";
  if (!portfolio.isSynced) return `${portfolio.name}, with amounts you typed in`;
  const wallets = portfolio.wallets.length;
  return `${portfolio.name}, synced with ${wallets === 1 ? "1 wallet" : `${wallets} wallets`}`;
}
