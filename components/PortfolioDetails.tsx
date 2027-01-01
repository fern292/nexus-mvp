"use client";

import { useTr } from "@/components/Language";
import { AllocationBars } from "@/components/charts";
import { Icon, type IconName } from "@/components/icons";
import { Notice, Panel, Skeleton } from "@/components/ui";
import { useApi, type Slice } from "@/lib/client-api";
import { usePortfolio } from "@/lib/use-portfolio";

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

/** What the value is made of, where it is, and what changed lately. */
export function PortfolioDetails() {
  const tr = useTr();
  const { portfolio, scoped } = usePortfolio();
  const allocation = useApi<{ byToken: Slice[]; bySource: Slice[] }>(
    scoped("/api/dashboard/allocation")
  );
  return (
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
  );
}
