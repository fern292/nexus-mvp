"use client";

import { AllocationBars, ValueChart } from "@/components/charts";
import { SummaryCards } from "@/components/SummaryCards";
import { SyncButton, useSync } from "@/components/SyncButton";
import { cardClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { useApi, type Slice } from "@/lib/client-api";
import { formatBalance, formatRelativeTime } from "@/lib/format";

interface Activity {
  id: string;
  assetName: string;
  symbol: string | null;
  balance: string;
  decimals: number;
  action: "added" | "updated" | "removed";
  timestamp: string;
}

const ACTIONS = {
  added: { icon: "✨", label: "Arrived" },
  updated: { icon: "🔄", label: "Balance changed" },
  removed: { icon: "📤", label: "No longer held" },
};

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-4 text-sm font-medium text-gray-300">{title}</h2>
      {children}
    </section>
  );
}

function ActivityFeed() {
  const { data, error } = useApi<{ activities: Activity[] }>("/api/dashboard/activity?limit=8");
  if (error && !data) return <Notice tone="error">{error.message}</Notice>;
  if (!data) return <Skeleton className="h-48" />;
  if (data.activities.length === 0) {
    return <p className="text-sm text-gray-400">Changes to your balances will show up here.</p>;
  }
  return (
    <ul className="divide-y divide-gray-800/70">
      {data.activities.map((a) => (
        <li key={a.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span aria-hidden className="text-lg">
            {ACTIONS[a.action].icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{a.assetName}</p>
            <p className="text-xs text-gray-400">
              {ACTIONS[a.action].label} · {formatRelativeTime(a.timestamp)}
            </p>
          </div>
          {a.action !== "removed" && (
            <span className="shrink-0 text-sm tabular-nums text-gray-300">
              {formatBalance(a.balance, a.decimals)} {a.symbol}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function DashboardView() {
  const allocation = useApi<{ byToken: Slice[]; byWallet: Slice[] }>("/api/dashboard/allocation");
  const history = useApi<{ points: Array<{ at: string; totalUsd: number }> }>(
    "/api/dashboard/history?days=30"
  );
  const { sync, syncing, notice } = useSync();

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="How your portfolio is doing">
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
            hour, each time it syncs.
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
            <Panel title="By wallet">
              <AllocationBars slices={allocation.data.byWallet} />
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
