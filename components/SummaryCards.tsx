"use client";

import Link from "next/link";
import { useApi, type Summary } from "@/lib/client-api";
import { formatRelativeTime, formatUsd } from "@/lib/format";
import { usePortfolio } from "@/lib/use-portfolio";
import { Change, Notice, Skeleton, StatCard } from "@/components/ui";

export function SummaryCards() {
  const { portfolio, scoped } = usePortfolio();
  const { data, error } = useApi<Summary>(scoped("/api/dashboard/summary"));
  if (error && !data) return <Notice tone="error">{error.message}</Notice>;
  if (!data) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }
  const link = "text-indigo-300 hover:text-indigo-200";
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <StatCard
        label={portfolio ? "Portfolio value" : "Total value"}
        value={formatUsd(data.totalUsd)}
        detail={
          <span className="text-gray-400">
            <Change percent={data.change24hPercent} /> in 24 hours
          </span>
        }
      />
      <StatCard
        label="Tokens"
        value={data.tokenCount}
        detail={
          <Link href="/portfolio" className={link}>
            See them all
          </Link>
        }
      />
      {portfolio && !portfolio.isSynced ? (
        <StatCard
          label="Amounts"
          value="By hand"
          detail={
            <Link href="/portfolio" className={link}>
              Edit or sync
            </Link>
          }
        />
      ) : (
        <StatCard
          label="Synced wallets"
          value={data.walletCount}
          detail={
            <Link href="/wallets" className={link}>
              {data.lastSyncAt ? `Synced ${formatRelativeTime(data.lastSyncAt)}` : "Not synced yet"}
            </Link>
          }
        />
      )}
      <StatCard
        label="Active alerts"
        value={data.activeAlerts}
        detail={
          <Link href="/alerts" className={link}>
            {data.unreadNotifications > 0 ? `${data.unreadNotifications} unread` : "Nothing new"}
          </Link>
        }
      />
    </div>
  );
}
