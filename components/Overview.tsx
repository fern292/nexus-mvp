"use client";

import Link from "next/link";
import { useState } from "react";
import { MoverBars, ValueChart, type Point } from "@/components/charts";
import { TokenMark } from "@/components/icons";
import { PortfolioButton } from "@/components/PortfolioForms";
import { cardClass, Change, linkClass, Notice, Panel, Skeleton, Total } from "@/components/ui";
import { useApi, type Mover, type Summary } from "@/lib/client-api";
import { formatGain, formatPercent, formatRelativeTime } from "@/lib/format";
import { RANGES, type Range } from "@/lib/history";
import { usePortfolio } from "@/lib/use-portfolio";

const RANGE_NAMES: Record<Range, string> = {
  "1D": "One day",
  "1W": "One week",
  "1M": "One month",
  "1Y": "One year",
};

interface History {
  range: Range;
  ranges: Range[];
  recordedSince: string | null;
  points: Point[];
}

/** The total, large, over how it got there. */
export function ValueHero({ compact = false }: { compact?: boolean }) {
  const { portfolio, scoped } = usePortfolio();
  const [asked, setAsked] = useState<Range>("1M");
  const { data: summary, error } = useApi<Summary>(scoped("/api/dashboard/summary"));
  const { data: history, error: historyError } = useApi<History>(
    scoped(`/api/dashboard/history?range=${asked}`)
  );

  return (
    <section className={`${cardClass} overflow-hidden ${compact ? "" : "pb-3"}`}>
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 pb-0 sm:px-6">
        <div>
          <h2 className="text-[15px] font-medium text-mute">
            {portfolio ? "Portfolio value" : "Total value"}
          </h2>
          {error && !summary ? (
            <div className="mt-2">
              <Notice tone="error">{error.message}</Notice>
            </div>
          ) : !summary ? (
            <div className="mt-2 h-[4.6rem] w-56 animate-pulse rounded-xl bg-raised" />
          ) : (
            <>
              <Total value={summary.totalUsd} className="text-[clamp(2.75rem,8vw,4rem)]" />
              <p className="flex flex-wrap items-baseline gap-x-2.5 text-lg font-medium">
                <Change
                  percent={summary.change24hPercent}
                  text={formatGain(summary.change24hUsd)}
                />
                <span className="text-[15px] font-normal text-mute">
                  {formatPercent(summary.change24hPercent)} in 24 hours
                </span>
              </p>
            </>
          )}
        </div>
        {!compact && history && (
          <div role="group" aria-label="Time shown" className="flex gap-1">
            {(Object.keys(RANGES) as Range[])
              .filter((range) => history.ranges.includes(range))
              .map((range) => (
                <button
                  key={range}
                  onClick={() => setAsked(range)}
                  aria-pressed={range === history.range}
                  aria-label={RANGE_NAMES[range]}
                  className={`rounded-full px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
                    range === history.range ? "bg-raised text-ink" : "text-mute hover:text-ink"
                  }`}
                >
                  {range}
                </button>
              ))}
          </div>
        )}
      </div>

      <div className={compact ? "mt-3" : "mt-4 px-3 sm:px-4"}>
        {historyError && !history ? (
          <div className="p-3">
            <Notice tone="error">{historyError.message}</Notice>
          </div>
        ) : !history ? (
          <div className={`${compact ? "h-28" : "mx-2 h-60"} animate-pulse rounded-xl bg-raised`} />
        ) : history.points.length < 2 ? (
          <p className={`px-5 text-mute sm:px-6 ${compact ? "pb-6" : "py-16 text-center"}`}>
            No history yet. Nexus records your value about once an hour while you use it, and the
            chart starts with the second point.
          </p>
        ) : (
          <>
            <ValueChart points={history.points} range={history.range} compact={compact} />
            {!compact && history.recordedSince && (
              <p className="px-2 pt-2 text-sm text-mute">
                Recorded since{" "}
                {new Date(history.recordedSince).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                })}
                . Longer views appear as the history grows.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function useMovers(limit: number) {
  const { scoped } = usePortfolio();
  return useApi<{ data: Mover[] }>(scoped(`/api/dashboard/movers?limit=${limit}`));
}

const QUIET = "Nothing moved in the last 24 hours, or there are no prices yet.";
const BASIS = "24-hour price changes, for the amounts you have now.";

/** Which tokens pushed the total up or down, side by side. */
export function MoversPanel() {
  const { data, error } = useMovers(8);
  return (
    <Panel title="What moved it today" className="flex flex-col">
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <div className="h-64 animate-pulse rounded-xl bg-raised" />
      ) : data.data.length === 0 ? (
        <p className="text-mute">{QUIET}</p>
      ) : (
        <>
          <MoverBars movers={data.data} />
          <p className="mt-auto pt-3 text-sm text-mute">{BASIS}</p>
        </>
      )}
    </Panel>
  );
}

/** The same news as a short list, for the home page. */
export function MoversList() {
  const { data, error } = useMovers(5);
  return (
    <section>
      <div className="mb-1 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">What moved it today</h2>
        <Link href="/dashboard" className={linkClass}>
          See all
        </Link>
      </div>
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-72" />
      ) : data.data.length === 0 ? (
        <p className="py-4 text-mute">{QUIET}</p>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {data.data.map((m) => (
              <li key={m.contract} className="flex items-center gap-3 py-3">
                <TokenMark contract={m.contract} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{m.name}</span>
                  <span className="block text-sm text-mute">{m.symbol}</span>
                </span>
                <span className="text-right font-mono text-[15px] font-medium">
                  <Change percent={m.change24h} text={formatGain(m.gainUsd)} />
                  <span className="block text-sm font-normal tabular-nums text-mute">
                    {formatPercent(m.change24h)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="pt-2 text-sm text-mute">{BASIS}</p>
        </>
      )}
    </section>
  );
}

const MAX_SHOWN = 4;

/** Every portfolio with what it is worth. Pressing one opens it on this page. */
export function PortfolioList({ className = "" }: { className?: string }) {
  const { portfolios, portfolio, error } = usePortfolio();
  if (error) return <Notice tone="error">{error.message}</Notice>;
  if (!portfolios) return <Skeleton className="h-28" />;
  if (portfolios.length < 2) return null;
  return (
    <div className={className}>
      {portfolios.slice(0, MAX_SHOWN).map((p) => (
        <PortfolioButton key={p.id} portfolio={p} isCurrent={p.id === portfolio?.id} />
      ))}
      {portfolios.length > MAX_SHOWN && (
        <Link href="/portfolio" className={`${linkClass} self-center`}>
          All {portfolios.length} portfolios
        </Link>
      )}
    </div>
  );
}

/** The newest notification, and how many prices are being watched. */
export function LatestAlert() {
  const { data, error } = useApi<{
    data: Array<{ id: string; title: string; read: boolean; createdAt: string }>;
  }>("/api/notifications?limit=1");
  const { data: summary, error: summaryError } = useApi<Summary>("/api/dashboard/summary");
  const failure = (data ? null : error) ?? (summary ? null : summaryError);
  if (failure) return <Notice tone="error">{failure.message}</Notice>;
  if (!data || !summary) return <Skeleton className="h-28" />;
  const [latest] = data.data;
  const { activeAlerts } = summary;
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="sr-only">Alerts</h2>
      {latest ? (
        <>
          <p className="flex items-center gap-2.5 font-semibold">
            {!latest.read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />}
            {latest.title}
          </p>
          <p className="text-sm text-mute">
            {latest.read ? "Your alert" : "New from your alerts"},{" "}
            {formatRelativeTime(latest.createdAt)}
          </p>
        </>
      ) : (
        <p className="text-mute">When an alert fires, it shows up here.</p>
      )}
      <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3">
        <span>{activeAlerts === 1 ? "1 alert is on" : `${activeAlerts} alerts are on`}</span>
        <Link href="/alerts" className={linkClass}>
          {activeAlerts > 0 ? "See alerts" : "Set one"}
        </Link>
      </div>
    </section>
  );
}
