"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { AllocationBars } from "@/components/charts";
import { GoalCard } from "@/components/GoalCard";
import { HoldingsTable, NoHoldings } from "@/components/HoldingsTable";
import { Icon, type IconName } from "@/components/icons";
import { LatestAlert, MoversPanel, PortfolioList, ValueHero } from "@/components/Overview";
import { PortfolioPicker } from "@/components/PortfolioPicker";
import { SinceLastVisit } from "@/components/SinceLastVisit";
import { SyncButton, useSync } from "@/components/SyncButton";
import { linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { useApi, type AssetPage, type Slice, type Summary } from "@/lib/client-api";
import { describeView, usePortfolio } from "@/lib/use-portfolio";

interface Activity {
  id: string;
  assetName: string;
  symbol: string | null;
  balance: string;
  decimals: number;
  /** Typed in, so the change was made here and not on Ethereum. */
  byHand: boolean;
  action: "added" | "updated" | "removed";
  timestamp: string;
}

const ACTIONS: Record<Activity["action"], { icon: IconName; label: string }> = {
  added: { icon: "arrive", label: "Arrived" },
  updated: { icon: "sync", label: "Balance changed" },
  removed: { icon: "leave", label: "No longer held" },
};
const TYPED_ACTIONS: typeof ACTIONS = {
  added: { icon: "hand", label: "Added by hand" },
  updated: { icon: "hand", label: "Amount changed" },
  removed: { icon: "leave", label: "Taken out" },
};

function ActivityFeed() {
  const tr = useTr();
  const { scoped } = usePortfolio();
  const { data, error } = useApi<{ activities: Activity[] }>(
    scoped("/api/dashboard/activity?limit=6")
  );
  if (error && !data) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  if (!data) return <div className="h-48 animate-pulse rounded-xl bg-raised" />;
  if (data.activities.length === 0) {
    return <p className="text-mute">{tr("Changes to your balances will show up here.")}</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {data.activities.map((a) => {
        const { icon, label } = (a.byHand ? TYPED_ACTIONS : ACTIONS)[a.action];
        return (
          <li key={a.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Icon name={icon} className="h-5 w-5 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{a.assetName}</p>
              <p className="text-sm text-mute">
                {tr(label)}, {tr.ago(a.timestamp)}
              </p>
            </div>
            {a.action !== "removed" && (
              <span className="shrink-0 text-[0.9375rem] tabular-nums text-soft">
                {tr.balance(a.balance, a.decimals)} {a.symbol}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Holdings() {
  const tr = useTr();
  const { portfolio, scoped } = usePortfolio();
  const { data, error } = useApi<AssetPage>(scoped("/api/assets?limit=6"));
  const { data: summary } = useApi<Summary>(scoped("/api/dashboard/summary"));
  return (
    <Panel
      title={tr("Holdings")}
      aside={
        <Link href="/portfolio" className={linkClass}>
          {data && data.pagination.total > 6 ? tr("All {0}", data.pagination.total) : tr("Open")}
        </Link>
      }
    >
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !data ? (
        <div className="h-80 animate-pulse rounded-xl bg-raised" />
      ) : data.data.length === 0 ? (
        <NoHoldings isSynced={portfolio?.isSynced ?? true} />
      ) : (
        <HoldingsTable assets={data.data} totalUsd={summary?.totalUsd ?? 0} />
      )}
    </Panel>
  );
}

export function DashboardView() {
  const tr = useTr();
  const { portfolios, portfolio, scoped } = usePortfolio();
  const allocation = useApi<{ byToken: Slice[]; bySource: Slice[] }>(
    scoped("/api/dashboard/allocation")
  );
  const { sync, syncing, notice } = useSync();

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title={tr("Dashboard")}
        subtitle={tr.any(describeView(portfolio, portfolios?.length))}
      >
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
      {notice}
      <SinceLastVisit />
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
        <ValueHero />
        <MoversPanel />
        <Holdings />
        <div className="grid content-start gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-1">
          <PortfolioList className="contents" />
          <GoalCard />
          <LatestAlert />
        </div>
      </div>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {allocation.error && !allocation.data ? (
          <Notice tone="error">{tr.any(allocation.error.message)}</Notice>
        ) : !allocation.data ? (
          <>
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </>
        ) : (
          <>
            <Panel title={tr("By token")}>
              <AllocationBars slices={allocation.data.byToken} />
            </Panel>
            <Panel title={portfolio?.isSynced ? tr("By wallet") : tr("Where it is")}>
              <AllocationBars slices={allocation.data.bySource} />
            </Panel>
          </>
        )}
        <Panel title={tr("Recent activity")} className="lg:col-span-2 xl:col-span-1">
          <ActivityFeed />
        </Panel>
      </div>
    </div>
  );
}
