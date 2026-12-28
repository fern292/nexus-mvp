"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CompareChart, CompareKey } from "@/components/CompareChart";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { RangePicker } from "@/components/RangePicker";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  Skeleton,
} from "@/components/ui";
import {
  api,
  errorMessage,
  type CoinDetails,
  type CoinPage,
  type MarketCoin,
} from "@/lib/client-api";
import { compareCoins, type PricePoint } from "@/lib/compare-coins";
import { formatAmount } from "@/lib/format";
import { DAY_MS, type Range, RANGES } from "@/lib/history";
import { every } from "@/lib/in-use";
import { searchCoins } from "@/lib/market-sort";
import { coinPath, useMarketPicks } from "@/lib/use-market";

const RANGE_WORDS: Record<Range, string> = {
  "1D": "in a day",
  "1W": "in a week",
  "1M": "in a month",
  "1Y": "in a year",
};
const MAX_FOUND = 8;
/** Less than what the page shows. */
const EVEN = 0.005;

/** What the market knows about one coin, shared with the coin's own page. */
function useCoin(key: string, range: Range) {
  const path = `/api/market/coins/${encodeURIComponent(key)}`;
  const page = useQuery({
    queryKey: ["/api/market/coins", key],
    queryFn: () => api<{ data: CoinPage }>(path),
    refetchInterval: every(2 * 60_000),
  });
  const history = useQuery({
    queryKey: [path, "history", range],
    queryFn: () => api<{ range: Range; points: PricePoint[] }>(`${path}/history?range=${range}`),
    // While another range is on its way, but never the line of another coin.
    placeholderData: (previous, query) => (query?.queryKey[0] === path ? previous : undefined),
    staleTime: 5 * 60_000,
  });
  const details = useQuery({
    queryKey: [path, "details"],
    queryFn: () => api<{ data: CoinDetails | null }>(`${path}/details`),
    staleTime: 60 * 60_000,
    refetchInterval: (query) => (query.state.data?.data === null ? 30_000 : false),
    enabled: Boolean(page.data?.data.coin.id),
  });
  return {
    coin: page.data?.data.coin,
    details: details.data?.data,
    history: history.data,
    error: page.error ?? (history.data ? null : history.error),
  };
}

/** One coin of Market Watch, including those someone added there. */
function CoinChooser({ except, onPick }: { except: string; onPick: (coin: MarketCoin) => void }) {
  const tr = useTr();
  const [query, setQuery] = useState("");
  const { byContract } = useMarketPicks();
  const market = useQuery({
    queryKey: ["/api/market"],
    queryFn: () => api<{ data: MarketCoin[] }>("/api/market"),
    staleTime: 2 * 60_000,
  });
  const found = useMemo(() => {
    const added = [...byContract.values()].flatMap((p) => p.coin ?? []);
    const others = [...(market.data?.data ?? []), ...added].filter((c) => c.contract !== except);
    return searchCoins(others, query).slice(0, MAX_FOUND);
  }, [market.data, byContract, except, query]);
  return (
    <div className="space-y-3">
      <input
        type="search"
        aria-label={tr("Find a coin")}
        placeholder={tr("Name, symbol or contract")}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={inputClass}
      />
      {market.error && !market.data ? (
        <Notice tone="error">{tr.any(errorMessage(market.error))}</Notice>
      ) : !market.data ? (
        <Skeleton className="h-64" />
      ) : found.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">
          {tr("No coin by that name. You can add it in Market Watch by its contract address.")}
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {found.map((coin) => (
            <li key={coin.contract}>
              <button
                onClick={() => onPick(coin)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-raised"
              >
                <TokenMark contract={coin.contract} coinId={coin.id} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{coin.name}</span>
                  <span className="block truncate text-sm text-mute">{coin.symbol}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Side = { coin: MarketCoin; details?: CoinDetails | null };

function Numbers({ sides }: { sides: Side[] }) {
  const tr = useTr();
  const rows: Array<[string, (side: Side) => React.ReactNode]> = [
    ["Price", ({ coin }) => (coin.price === null ? tr("No price") : tr.price(coin.price))],
    ["Last 24 hours", ({ coin }) => <Change percent={coin.change24h} />],
    ["Last 7 days", ({ coin }) => <Change percent={coin.change7d} />],
    ["Place by market cap", ({ coin }) => coin.rank ?? "—"],
    ["Market cap", ({ coin }) => tr.usdShort(coin.marketCap)],
    ["24h volume", ({ coin }) => tr.usdShort(coin.volume24h)],
    ["Circulating supply", ({ coin }) => (coin.supply === null ? "—" : formatAmount(coin.supply))],
    ["Highest ever", ({ details }) => (details?.high ? tr.price(details.high.price) : "—")],
    [
      "Since its highest",
      ({ coin, details }) =>
        coin.price !== null && details?.high ? (
          <Change percent={(coin.price / details.high.price - 1) * 100} />
        ) : (
          "—"
        ),
    ],
  ];
  return (
    <Panel title={tr("Key numbers")}>
      <table className="w-full table-fixed text-[0.9375rem]">
        <thead>
          <tr>
            <td />
            {sides.map(({ coin }) => (
              <th
                key={coin.contract}
                scope="col"
                className="break-words pb-3 pl-3 text-right font-semibold"
              >
                <Link href={coinPath(coin)} className="rounded hover:underline">
                  {coin.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, show]) => (
            <tr key={label} className="border-t border-line">
              <th scope="row" className="py-3 text-left font-normal text-mute">
                {tr(label)}
              </th>
              {sides.map((side) => (
                <td
                  key={side.coin.contract}
                  className="break-words py-3 pl-3 text-right font-medium tabular-nums"
                >
                  {show(side)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** Two coins next to each other: how they moved from the same day, and how large they are. */
export function CompareCoinsView({ start }: { start: [string, string] }) {
  const tr = useTr();
  const [keys, setKeys] = useState(start);
  const [range, setRange] = useState<Range>("1M");
  const [picking, setPicking] = useState<0 | 1 | null>(null);
  const sides = [useCoin(keys[0], range), useCoin(keys[1], range)];
  const [a, b] = sides;
  const error = a.error ?? b.error;

  const isLoaded = a.history && b.history && a.history.range === b.history.range;
  const points = isLoaded ? compareCoins(a.history!.points, b.history!.points) : null;
  const drawn = isLoaded ? a.history!.range : range;
  const end = points?.[points.length - 1];
  // A young coin has no prices from the whole time asked for.
  const isShort = points && points[0].at > points.at(-1)!.at - RANGES[drawn] * DAY_MS * 0.9;
  const when = isShort
    ? tr("since {0}", tr.day(new Date(points[0].at).toISOString().slice(0, 10)))
    : tr(RANGE_WORDS[drawn]);

  const pick = (coin: MarketCoin) => {
    const key = coin.id ?? coin.contract;
    const next: [string, string] = picking === 0 ? [key, keys[1]] : [keys[0], key];
    setKeys(next);
    setPicking(null);
    // So that the page can be sent to someone, or opened again.
    window.history.replaceState(null, "", `?${new URLSearchParams({ a: next[0], b: next[1] })}`);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Compare two coins")}
        subtitle={tr("How they moved from the same start, and how large they are")}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {sides.map(({ coin }, i) => (
          <button
            key={i}
            onClick={() => setPicking(i as 0 | 1)}
            className={`${cardClass} flex items-center gap-3 p-4 text-left ring-1 ring-inset ring-edge/60 hover:ring-edge`}
          >
            {coin && <TokenMark contract={coin.contract} coinId={coin.id} />}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{coin?.name ?? "…"}</span>
              <span className="block truncate text-sm text-mute">{coin?.symbol ?? "…"}</span>
            </span>
            <span className="text-[0.9375rem] font-medium text-accent">{tr("Change")}</span>
          </button>
        ))}
      </div>
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {a.coin && b.coin ? (
        <>
          <section className={`${cardClass} pb-4`} aria-label={tr("How they moved")}>
            <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
              <div className="space-y-2">
                {end && (
                  <>
                    <p className="text-xl font-semibold">
                      {Math.abs(end.a - end.b) < EVEN
                        ? tr("They did just as well {0}", when)
                        : tr("{0} did better {1}", end.a > end.b ? a.coin.name : b.coin.name, when)}
                    </p>
                    <CompareKey names={[a.coin.name, b.coin.name]} changes={[end.a, end.b]} />
                  </>
                )}
              </div>
              <RangePicker chosen={range} onChoose={setRange} />
            </div>
            <div className="mt-4 px-3 sm:px-4">
              {points ? (
                <CompareChart
                  points={points}
                  names={[a.coin.name, b.coin.name]}
                  range={drawn}
                  when={when}
                />
              ) : isLoaded ? (
                <p className="px-5 py-16 text-center text-mute">
                  {tr("Nobody recorded prices for both coins in that time.")}
                </p>
              ) : (
                !error && <div className="mx-2 h-60 animate-pulse rounded-xl bg-raised" />
              )}
            </div>
          </section>
          <Numbers sides={[a as Side, b as Side]} />
          <p className="text-sm text-mute">
            {tr("What a coin did in the past doesn't say what it will do next.")}
          </p>
        </>
      ) : (
        !error && <Skeleton className="h-96" />
      )}
      {picking !== null && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(null)}>
          <CoinChooser except={sides[1 - picking].coin?.contract ?? ""} onPick={pick} />
        </Dialog>
      )}
    </div>
  );
}
