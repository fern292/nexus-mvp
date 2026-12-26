"use client";

import { formatPercent } from "@/lib/format";

export const cardClass = "rounded-lg border border-gray-800 bg-gray-900/50";
export const primaryButton =
  "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60";
export const secondaryButton =
  "rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-800 disabled:opacity-60";
export const dangerButton =
  "rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-60";
export const inputClass =
  "w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none";

export function Spinner() {
  return (
    <span
      role="status"
      aria-label="Loading"
      className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"
    />
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="text-gray-400">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
}) {
  return (
    <div className={`${cardClass} p-4 sm:p-5`}>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="mt-2 text-xl sm:text-2xl font-bold tabular-nums text-white">{value}</p>
      {detail && <div className="mt-1 text-sm">{detail}</div>}
    </div>
  );
}

/** Up is green and down is red, and the sign says the same thing without color. */
export function Change({ percent }: { percent: number | null }) {
  const color =
    percent === null || Math.abs(percent) < 0.005
      ? "text-gray-400"
      : percent > 0
        ? "text-green-400"
        : "text-red-400";
  return <span className={`tabular-nums ${color}`}>{formatPercent(percent)}</span>;
}

export function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-gray-800/60 ${className}`} />;
}

export function Notice({
  tone,
  children,
}: {
  tone: "info" | "error" | "warning";
  children: React.ReactNode;
}) {
  const tones = {
    info: "border-indigo-800/60 bg-indigo-950/40 text-indigo-200",
    warning: "border-amber-800/60 bg-amber-950/30 text-amber-200",
    error: "border-red-900/60 bg-red-950/30 text-red-300",
  };
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </p>
  );
}
