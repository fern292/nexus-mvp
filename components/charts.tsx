"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUsd } from "@/lib/format";
import type { Slice } from "@/lib/client-api";

const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#3b82f6", "#64748b"];

const shortDate = (at: number) =>
  new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export function ValueChart({ points }: { points: Array<{ at: string; totalUsd: number }> }) {
  const data = points.map((p) => ({ at: new Date(p.at).getTime(), totalUsd: p.totalUsd }));
  return (
    <div className="h-64" role="img" aria-label="Portfolio value over the last 30 days">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="value-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="at"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={shortDate}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={48}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(v: number) =>
              v.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                notation: "compact",
                maximumFractionDigits: 1,
              })
            }
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={64}
          />
          <Tooltip
            contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
            labelStyle={{ color: "#9ca3af" }}
            itemStyle={{ color: "#ffffff" }}
            labelFormatter={(at) => shortDate(Number(at))}
            formatter={(value) => [formatUsd(Number(value)), "Value"]}
          />
          <Area
            type="monotone"
            dataKey="totalUsd"
            stroke="#818cf8"
            strokeWidth={2}
            fill="url(#value-fill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Shares of the total as labeled bars, which stay readable with tiny slices. */
export function AllocationBars({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((sum, s) => sum + s.valueUsd, 0);
  if (total === 0) return <p className="text-sm text-gray-400">Nothing with a price yet.</p>;
  return (
    <ul className="space-y-3">
      {slices.map((slice, i) => {
        const percent = (slice.valueUsd / total) * 100;
        return (
          <li key={`${slice.name}-${i}`}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-gray-200">{slice.name}</span>
              <span className="shrink-0 tabular-nums text-gray-400">
                {formatUsd(slice.valueUsd)} ({percent < 1 ? "<1" : Math.round(percent)}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(percent, 0.5)}%`, backgroundColor: COLORS[i % 6] }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
