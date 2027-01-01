"use client";

import { HideButton } from "@/components/HideAmounts";
import { useTr } from "@/components/Language";
import Link from "next/link";
import { useState } from "react";
import { MoverBars } from "@/components/charts";
import { HistoryChart, type History } from "@/components/ValueHistory";
import { RangePicker } from "@/components/RangePicker";
import { cardClass, Change, linkClass, Notice, Panel, Skeleton, Total } from "@/components/ui";
import { useApi, type Mover, type Summary } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import type { Range } from "@/lib/history";
import { usePortfolio } from "@/lib/use-portfolio";

/** The total, large, over how it got there. */
export function ValueHero({ children }: { children?: React.ReactNode }) {
  const tr = useTr();
  const { portfolio, scoped } = usePortfolio();
  const [asked, setAsked] = useState<Range>("1M");
  const { data: summary, error } = useApi<Summary>(scoped("/api/dashboard/summary"));
  const { data: history, error: historyError } = useApi<History>(
    scoped(`/api/dashboard/history?range=${asked}`)
  );

  return (
    <section className={`${cardClass} overflow-hidden pb-3`}>
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 pb-0 sm:px-6">
        <div>
          <div className="-my-1.5 flex items-center gap-1">
            <h2 className="text-[0.9375rem] font-medium text-mute">
              {portfolio ? tr("Portfolio value") : tr("Total value")}
            </h2>
            <HideButton />
          </div>
          {error && !summary ? (
            <div className="mt-2">
              <Notice tone="error">{tr.any(error.message)}</Notice>
            </div>
          ) : !summary ? (
            <div className="mt-2 h-[4.6rem] w-56 animate-pulse rounded-xl bg-raised" />
          ) : (
            <>
              <Total value={summary.totalUsd} className="text-[clamp(2.75rem,8vw,4rem)]" />
              <p className="flex flex-wrap items-baseline gap-x-2.5 text-lg font-medium">
                <Change percent={summary.change24hPercent} text={tr.gain(summary.change24hUsd)} />
                <span className="text-[0.9375rem] font-normal text-mute">
                  {tr("{0} in 24 hours", formatPercent(summary.change24hPercent))}
                </span>
              </p>
            </>
          )}
        </div>
        {history && (
          <RangePicker ranges={history.ranges} chosen={history.range} onChoose={setAsked} />
        )}
      </div>
      <div className="px-5 sm:px-6">{children}</div>
      <div className="mt-4 px-3 sm:px-4">
        <HistoryChart history={history} error={historyError} />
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
  const tr = useTr();
  const { data, error } = useMovers(8);
  return (
    <Panel title={tr("What moved it today")} className="flex flex-col">
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !data ? (
        <div className="h-64 animate-pulse rounded-xl bg-raised" />
      ) : data.data.length === 0 ? (
        <p className="text-mute">{tr(QUIET)}</p>
      ) : (
        <>
          <MoverBars movers={data.data} />
          <p className="mt-auto pt-3 text-sm text-mute">{tr(BASIS)}</p>
        </>
      )}
    </Panel>
  );
}

/** The newest notification, and how many prices are being watched. */
export function LatestAlert() {
  const tr = useTr();
  const { data, error } = useApi<{
    data: Array<{ id: string; title: string; read: boolean; createdAt: string }>;
  }>("/api/notifications?limit=1");
  const { data: summary, error: summaryError } = useApi<Summary>("/api/dashboard/summary");
  const failure = (data ? null : error) ?? (summary ? null : summaryError);
  if (failure) return <Notice tone="error">{tr.any(failure.message)}</Notice>;
  if (!data || !summary) return <Skeleton className="h-28" />;
  const [latest] = data.data;
  const { activeAlerts } = summary;
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="sr-only">{tr("Alerts")}</h2>
      {latest ? (
        <>
          <p className="flex items-center gap-2.5 font-semibold">
            {!latest.read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />}
            {tr.notice(latest.title)}
          </p>
          <p className="text-sm text-mute">
            {latest.read ? tr("Your alert") : tr("New from your alerts")},{" "}
            {tr.ago(latest.createdAt)}
          </p>
        </>
      ) : (
        <p className="text-mute">{tr("When an alert fires, it shows up here.")}</p>
      )}
      <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3">
        <span>
          {activeAlerts === 1 ? tr("1 alert is on") : tr("{0} alerts are on", activeAlerts)}
        </span>
        <Link href="/alerts" className={linkClass}>
          {activeAlerts > 0 ? tr("See alerts") : tr("Set one")}
        </Link>
      </div>
    </section>
  );
}
