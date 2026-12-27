"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AddToPortfolio } from "@/components/AddToPortfolio";
import { AlertForm } from "@/components/AlertForm";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark, Trend } from "@/components/icons";
import { MarketSummary } from "@/components/MarketSummary";
import { Select } from "@/components/PortfolioPicker";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  primaryButton,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { describe, type Alert } from "@/lib/alert-text";
import {
  api,
  errorMessage,
  useApi,
  type MarketCoin,
  type MarketPick,
  type MarketTotals,
} from "@/lib/client-api";
import { formatAmount, formatRelativeTime, formatUsd, formatUsdShort } from "@/lib/format";
import {
  COLUMNS,
  nextSort,
  searchCoins,
  sortCoins,
  type Sort,
  type SortKey,
} from "@/lib/market-sort";

const PER_PAGE = 100;
const PICKS = "/api/market/picks";
const VIEWS = [
  { key: "all", label: "All coins" },
  { key: "watched", label: "Watch list" },
  { key: "added", label: "Added by you" },
] as const;
type View = (typeof VIEWS)[number]["key"];

interface Imported {
  symbol: string;
  name: string;
  wasThere: boolean;
  isUnlisted: boolean;
  looksLike?: string;
}

/** Bring in a coin by its contract address. */
function ImportCoin({
  onDone,
  onClose,
}: {
  onDone: (coin: Imported) => void;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [address, setAddress] = useState("");
  const add = useMutation({
    mutationFn: () => api<{ data: Imported }>("/api/market/import", "POST", { address }),
    onSuccess: async ({ data }) => {
      await queryClient.invalidateQueries({ queryKey: [PICKS] });
      onDone(data);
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
        <h2 className="text-lg font-semibold">Add a coin</h2>
        <p className="text-[15px] text-mute">
          Paste its contract address, from Ethereum, Solana, Base, BNB Chain or another network.
          Take it from the project&apos;s own site, because anyone can copy a name.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Contract address"
          placeholder="Contract address"
          autoComplete="off"
          spellCheck={false}
          autoFocus
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className={`${inputClass} sm:flex-1`}
        />
        <div className="flex gap-2">
          <button type="submit" disabled={add.isPending} className={primaryButton}>
            {add.isPending ? "Looking..." : "Add coin"}
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
        </div>
      </div>
      {add.error && <Notice tone="error">{errorMessage(add.error)}</Notice>}
    </form>
  );
}

function CoinRow({
  coin,
  pick,
  trend,
  alerts,
  onWatch,
  onAdd,
  onAlert,
  onRemove,
}: {
  coin: MarketCoin;
  pick?: MarketPick;
  trend?: number[];
  /** How many alerts this person has on it. */
  alerts: number;
  onWatch: () => void;
  onAdd: () => void;
  onAlert: () => void;
  onRemove: () => void;
}) {
  const cell = "px-2 py-2.5 text-right font-mono text-sm tabular-nums whitespace-nowrap";
  const isWatched = Boolean(pick?.isWatched);
  return (
    <tr className="group border-t border-line">
      <th
        scope="row"
        className="sticky left-0 z-10 bg-panel py-2.5 pl-2 pr-3 text-left font-normal sm:pl-4"
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onWatch}
            aria-pressed={isWatched}
            aria-label={`Watch ${coin.name}`}
            title={isWatched ? "Take off your watch list" : "Put on your watch list"}
            className={`-my-1 rounded-lg p-1.5 ${isWatched ? "text-warn" : "text-mute hover:text-ink"}`}
          >
            <Icon name="star" className={`h-5 w-5 ${isWatched ? "[&>path]:fill-current" : ""}`} />
          </button>
          <span className="hidden w-9 text-right font-mono text-sm tabular-nums text-mute sm:block">
            {coin.rank ?? "—"}
          </span>
          <TokenMark contract={coin.contract} coinId={coin.id} className="h-8 w-8" />
          <span className="w-24 min-w-0 sm:w-32 2xl:w-48">
            <span className="block truncate text-[15px] font-semibold">{coin.name}</span>
            <span className="block truncate text-sm text-mute">{coin.symbol}</span>
          </span>
          {/* One above the other on a phone, where the numbers need the room. */}
          <span className="-my-2 flex flex-col sm:my-0 sm:flex-row">
            <button
              onClick={onAdd}
              aria-label={`Add ${coin.name} to a portfolio`}
              title="Add to a portfolio"
              className="rounded-lg p-1 sm:p-1.5 text-accent hover:bg-raised"
            >
              <Icon name="plus" className="h-5 w-5" />
            </button>
            <button
              onClick={onAlert}
              aria-label={`Set an alert for ${coin.name}${alerts ? `, ${alerts} set` : ""}`}
              title={alerts ? `Set another alert. You have ${alerts}.` : "Set an alert"}
              className={`rounded-lg p-1 hover:bg-raised sm:p-1.5 ${alerts ? "text-warn" : "text-accent"}`}
            >
              <Icon
                name="bell"
                className={`h-5 w-5 ${alerts ? "[&>path:first-child]:fill-current" : ""}`}
              />
            </button>
          </span>
        </div>
      </th>
      <td className={`${cell} text-[15px] font-medium`}>
        {coin.price === null ? "No price" : formatUsd(coin.price)}
      </td>
      <td className={cell}>
        <Change percent={coin.change1h} />
      </td>
      <td className={cell}>
        <Change percent={coin.change24h} />
      </td>
      <td className={cell}>
        <Change percent={coin.change7d} />
        {trend && <Trend prices={trend} className="ml-auto mt-0.5 h-[22px] w-[72px]" />}
      </td>
      <td className={cell}>{formatUsdShort(coin.marketCap)}</td>
      <td className={cell}>{formatUsdShort(coin.volume24h)}</td>
      <td className={cell}>{coin.supply === null ? "—" : formatAmount(coin.supply)}</td>
      <td className="py-2.5 pr-2 text-right">
        {pick?.isImported && (
          <button
            onClick={onRemove}
            aria-label={`Remove ${coin.name}`}
            title="Remove from your list"
            className="-my-1 rounded-lg p-1.5 text-mute hover:bg-raised hover:text-ink"
          >
            <Icon name="close" />
          </button>
        )}
      </td>
    </tr>
  );
}

function Empty({ view, query }: { view: View; query: string }) {
  const [title, text] = query
    ? ["No coins match", "Try another name, or add the coin by its contract address."]
    : view === "watched"
      ? ["Nothing on your watch list yet", "Press the star next to a coin to keep an eye on it."]
      : ["You haven't added a coin yet", "Press Add a coin and paste its contract address."];
  return (
    <div className="px-4 py-12 text-center">
      <Icon
        name={query ? "search" : view === "watched" ? "star" : "plus"}
        className="mx-auto h-9 w-9 text-accent"
      />
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 text-mute">{text}</p>
    </div>
  );
}

export function MarketView() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const market = useQuery({
    queryKey: ["/api/market"],
    queryFn: () =>
      api<{ data: MarketCoin[]; totals: MarketTotals | null; fetchedAt: number }>("/api/market"),
    // The server has new prices every five minutes, and a thousand coins are a lot to send.
    staleTime: 2 * 60_000,
    refetchInterval: 2 * 60_000,
  });
  const trends = useQuery({
    queryKey: ["/api/market/trends"],
    queryFn: () => api<{ data: Record<string, number[]> }>("/api/market/trends"),
    // They are saved along with the first list, and then once an hour.
    enabled: market.isSuccess,
    staleTime: 30 * 60_000,
  });
  const picks = useApi<{ data: MarketPick[] }>(PICKS);
  const alerts = useApi<{ data: Alert[] }>("/api/alerts");
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "marketCap", descending: true });
  const [page, setPage] = useState(1);
  const [importing, setImporting] = useState(false);
  const [adding, setAdding] = useState<MarketCoin | null>(null);
  const [alerting, setAlerting] = useState<MarketCoin | null>(null);
  const [message, setMessage] = useState<{ tone: "info" | "warning"; text: string } | null>(null);
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message?.tone !== "info") return;
    const timer = setTimeout(() => setMessage(null), 8_000);
    return () => clearTimeout(timer);
  }, [message]);

  const refreshPicks = () => queryClient.invalidateQueries({ queryKey: [PICKS] });
  const watch = useMutation({
    mutationFn: (body: { contract: string; isWatched: boolean }) => api(PICKS, "PUT", body),
    onSuccess: refreshPicks,
  });
  const remove = useMutation({
    mutationFn: (contract: string) =>
      api(`${PICKS}?contract=${encodeURIComponent(contract)}`, "DELETE"),
    onSuccess: refreshPicks,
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
  const shown = useMemo(() => {
    const top = market.data?.data ?? [];
    const others = [...byContract.values()].flatMap((p) => p.coin ?? []);
    const coins = [...top, ...others].filter((c) => {
      const pick = byContract.get(c.contract);
      return view === "all" || (view === "watched" ? pick?.isWatched : pick?.isImported);
    });
    return searchCoins(sortCoins(coins, sort), query);
  }, [market.data, byContract, view, sort, query]);

  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const turnTo = (next: number) => {
    setPage(next);
    table.current?.scrollIntoView({ block: "start" });
  };
  const sortBy = (next: Sort) => {
    setSort(next);
    setPage(1);
  };
  const error = watch.error ?? remove.error;

  return (
    <div className="space-y-6">
      <PageHeader title="Market Watch" subtitle="The 1,000 largest coins, and any you add">
        <button onClick={() => setImporting(true)} className={primaryButton}>
          <Icon name="plus" />
          Add a coin
        </button>
      </PageHeader>

      {importing && (
        <ImportCoin
          onClose={() => setImporting(false)}
          onDone={({ name, symbol, wasThere, isUnlisted, looksLike }) => {
            setImporting(false);
            setView(wasThere ? "all" : "added");
            setQuery(wasThere ? name : "");
            setPage(1);
            if (wasThere) setMessage({ tone: "info", text: `${name} was already on the list.` });
            else if (isUnlisted) {
              setMessage({
                tone: "warning",
                text: `Added ${name || symbol}, read from Ethereum. ${
                  looksLike
                    ? `It is not ${looksLike}, though it uses the same name or symbol.`
                    : "CoinGecko doesn't list it, so make sure the address is the one you mean."
                }`,
              });
            } else setMessage({ tone: "info", text: `Added ${name}.` });
          }}
        />
      )}
      {message && (
        // Stays in view, as the coin it is about can be far down the list.
        <div className="sticky top-4 z-20">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}

      {market.data && view === "all" && (
        <MarketSummary coins={market.data.data} totals={market.data.totals} />
      )}

      <div ref={table} className="scroll-mt-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            role="group"
            aria-label="Choose what to list"
            className="flex max-w-full self-start rounded-full bg-panel p-1"
          >
            {VIEWS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  setView(key);
                  setPage(1);
                }}
                aria-pressed={view === key}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 sm:text-[15px] ${
                  view === key ? "bg-raised text-ink" : "text-mute hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="Search coins"
            placeholder="Name, symbol or contract"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} lg:flex-1`}
          />
          {/* On a phone most column heads are off to the side. */}
          <div className="flex gap-2 lg:hidden">
            <Select
              aria-label="Sort by"
              value={sort.key}
              onChange={(e) => {
                const key = e.target.value as SortKey;
                sortBy({ key, descending: key !== "name" });
              }}
              className="flex-1"
            >
              {COLUMNS.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
            <button
              onClick={() => sortBy({ ...sort, descending: !sort.descending })}
              className={secondaryButton}
            >
              {sort.key === "name"
                ? sort.descending
                  ? "Z to A"
                  : "A to Z"
                : sort.descending
                  ? "High to low"
                  : "Low to high"}
            </button>
          </div>
        </div>

        {market.error && !market.data ? (
          <Notice tone="error">{market.error.message}</Notice>
        ) : !market.data || !picks.data ? (
          <Skeleton className="h-96" />
        ) : (
          // One plain color, as the names stay in place while the numbers slide under them.
          <div className="overflow-hidden rounded-3xl bg-panel">
            {shown.length === 0 ? (
              <Empty view={view} query={query.trim()} />
            ) : (
              <div
                className="relative overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Coins"
              >
                <table className="w-full text-[15px]">
                  <thead>
                    <tr className="whitespace-nowrap text-xs uppercase tracking-wider text-mute">
                      {COLUMNS.map(({ key, label }) => (
                        <th
                          key={key}
                          aria-sort={
                            sort.key !== key ? "none" : sort.descending ? "descending" : "ascending"
                          }
                          className={
                            key === "name"
                              ? "sticky left-0 z-10 bg-panel px-4 text-left font-medium"
                              : "px-2 text-right font-medium"
                          }
                        >
                          <button
                            onClick={() => sortBy(nextSort(sort, key))}
                            className={`inline-flex items-center gap-1 py-3 uppercase tracking-wider hover:text-ink ${
                              sort.key === key ? "text-ink" : ""
                            } ${key === "name" ? "" : "flex-row-reverse text-right"}`}
                          >
                            <span className={key === "supply" ? "w-24 whitespace-normal" : ""}>
                              {label}
                            </span>
                            <Icon
                              name="down"
                              className={`h-3.5 w-3.5 ${sort.key === key ? "" : "invisible"} ${
                                sort.descending ? "" : "rotate-180"
                              }`}
                            />
                          </button>
                        </th>
                      ))}
                      <th>
                        <span className="sr-only">Remove</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((coin) => {
                      const pick = byContract.get(coin.contract);
                      return (
                        <CoinRow
                          key={coin.contract}
                          coin={coin}
                          pick={pick}
                          trend={coin.id ? trends.data?.data[coin.id] : undefined}
                          alerts={alertCounts.get(coin.contract) ?? 0}
                          onAdd={() => setAdding(coin)}
                          onAlert={() => setAlerting(coin)}
                          onRemove={() => remove.mutate(coin.contract)}
                          onWatch={() =>
                            watch.mutate({ contract: coin.contract, isWatched: !pick?.isWatched })
                          }
                        />
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {market.data && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-mute">
            <p>
              Real market data by{" "}
              <a
                href="https://www.coingecko.com"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                CoinGecko
              </a>
              , from {formatRelativeTime(new Date(market.data.fetchedAt))}
              {session?.user.isDemo && ". Only your demo wallets are made up"}.
            </p>
            {pages > 1 && (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => turnTo(current - 1)}
                  disabled={current === 1}
                  className={quietButton}
                >
                  Previous
                </button>
                <span className="tabular-nums">
                  Page {current} of {pages}
                </span>
                <button
                  onClick={() => turnTo(current + 1)}
                  disabled={current === pages}
                  className={quietButton}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {alerting && (
        <Dialog title={`Alert for ${alerting.name}`} onClose={() => setAlerting(null)}>
          <AlertForm
            coin={{ ...alerting, priceUsd: alerting.price, listed: true }}
            onClose={() => setAlerting(null)}
            onCreated={(alert) =>
              setMessage({ tone: "info", text: `Alert set: ${describe(alert)}.` })
            }
          />
        </Dialog>
      )}
      {adding && (
        <AddToPortfolio
          coin={adding}
          onClose={() => setAdding(null)}
          onAdded={(portfolio) =>
            setMessage({ tone: "info", text: `Added ${adding.name} to ${portfolio}.` })
          }
        />
      )}
    </div>
  );
}
