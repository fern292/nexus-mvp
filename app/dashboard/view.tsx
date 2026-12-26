"use client";

import { AllocationBars, ValueChart } from "@/components/charts";
import { PortfolioPicker } from "@/components/PortfolioPicker";
import { SummaryCards } from "@/components/SummaryCards";
import { SyncButton, useSync } from "@/components/SyncButton";
import { cardClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { useApi, type Slice } from "@/lib/client-api";
import { formatBalance, formatRelativeTime } from "@/lib/format";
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

const ACTIONS = {
  added: { icon: "✨", label: "Arrived" },
  updated: { icon: "🔄", label: "Balance changed" },
  removed: { icon: "📤", label: "No longer held" },
};
const TYPED_ACTIONS = { ...ACTIONS, added: { icon: "✏️", label: "Added by hand" } };

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-4 text-sm font-medium text-gray-300">{title}</h2>
      {children}
    </section>
  );
}

function ActivityFeed() {
  const { scoped } = usePortfolio();
  const { data, error } = useApi<{ activities: Activity[] }>(
    scoped("/api/dashboard/activity?limit=8")
  );
  if (error && !data) return <Notice tone="error">{error.message}</Notice>;
  if (!data) return <Skeleton className="h-48" />;
  if (data.activities.length === 0) {
    return <p className="text-sm text-gray-400">Changes to your balances will show up here.</p>;
  }
  return (
    <ul className="divide-y divide-gray-800/70">
      {data.activities.map((a) => {
        const { icon, label } = (a.byHand ? TYPED_ACTIONS : ACTIONS)[a.action];
        return (
          <li key={a.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span aria-hidden className="text-lg">
              {icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{a.assetName}</p>
              <p className="text-xs text-gray-400">
                {label} · {formatRelativeTime(a.timestamp)}
              </p>
            </div>
            {a.action !== "removed" && (
              <span className="shrink-0 text-sm tabular-nums text-gray-300">
                {formatBalance(a.balance, a.decimals)} {a.symbol}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function DashboardView() {
  const { portfolios, portfolio, scoped } = usePortfolio();
  const allocation = useApi<{ byToken: Slice[]; bySource: Slice[] }>(
    scoped("/api/dashboard/allocation")
  );
  const history = useApi<{ points: Array<{ at: string; totalUsd: number }> }>(
    scoped("/api/dashboard/history?days=30")
  );
  const { sync, syncing, notice } = useSync();

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle={describeView(portfolio, portfolios?.length)}>
        <PortfolioPicker />
        <SyncButton sync={sync} syncing={syncing} />
      </PageHeader>
      {notice}
      <SummaryCards />

      <Panel title="Value over 30 days">
        {history.error && !history.data ? (
          <Notice tone="error">{history.error.message}</Notice>
        ) : !history.data ? (
          <Skeleton className="h-64" />
        ) : history.data.points.length < 2 ? (
          <p className="py-10 text-center text-sm text-gray-400">
            The chart starts once there are two points. Nexus records your total at most once an
            hour, whenever prices or balances are read.
          </p>
        ) : (
          <ValueChart points={history.data.points} />
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        {allocation.error && !allocation.data ? (
          <Notice tone="error">{allocation.error.message}</Notice>
        ) : !allocation.data ? (
          <>
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </>
        ) : (
          <>
            <Panel title="By token">
              <AllocationBars slices={allocation.data.byToken} />
            </Panel>
            <Panel title={portfolio?.isSynced ? "By wallet" : "Where it is"}>
              <AllocationBars slices={allocation.data.bySource} />
            </Panel>
          </>
        )}
      </div>

      <Panel title="Recent activity">
        <ActivityFeed />
      </Panel>
    </div>
  );
}
