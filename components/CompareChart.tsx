"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTr } from "@/components/Language";
import { Change } from "@/components/ui";
import type { ComparedPoint } from "@/lib/compare-coins";
import { formatPercent } from "@/lib/format";
import type { Range } from "@/lib/history";
import { paint, slicePaints } from "@/lib/theme";

/** The second line is also dashed, for whoever can't tell the colors apart. */
const LINES = [
  { key: "a", color: slicePaints[0], dash: undefined },
  { key: "b", color: slicePaints[3], dash: "7 4" },
] as const;

/** Which line is which coin, and how far it moved. */
export function CompareKey({
  names,
  changes,
}: {
  names: [string, string];
  changes: [number, number];
}) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
      {LINES.map(({ key, color, dash }, i) => (
        <li key={key} className="flex items-center gap-2">
          <svg viewBox="0 0 26 4" aria-hidden className="h-1 w-[1.625rem]">
            <path d="M0 2H26" stroke={color} strokeWidth={3} strokeDasharray={dash} />
          </svg>
          <span className="text-soft">{names[i]}</span>
          <span className="font-medium tabular-nums">
            <Change percent={changes[i]} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** How two coins moved since the same moment, both from zero. */
export function CompareChart({
  points,
  names,
  range,
  when,
}: {
  points: ComparedPoint[];
  names: [string, string];
  range: Range;
  /** The time it covers, in words. */
  when: string;
}) {
  const tr = useTr();
  const day = (at: number) =>
    new Date(at).toLocaleDateString(tr.locale, { month: "short", day: "numeric" });
  const hour = (at: number) =>
    new Date(at).toLocaleTimeString(tr.locale, { hour: "numeric", minute: "2-digit" });
  const last = points[points.length - 1];
  return (
    <figure className="h-60 xl:h-[17.5rem]">
      <figcaption className="sr-only">
        {tr(
          "{0} moved {1} and {2} moved {3} {4}.",
          names[0],
          formatPercent(last.a),
          names[1],
          formatPercent(last.b),
          when
        )}
      </figcaption>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={points}
          margin={{ top: 10, right: 18, bottom: 0, left: 0 }}
          accessibilityLayer
        >
          <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />
          <ReferenceLine y={0} stroke={paint.mute} />
          <XAxis
            dataKey="at"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={range === "1D" ? hour : day}
            tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
            tickLine={false}
            axisLine={false}
            minTickGap={56}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(v: number) =>
              `${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`
            }
            tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
            tickLine={false}
            axisLine={false}
            width={62}
          />
          <Tooltip
            contentStyle={{ background: paint.rail, border: "none", borderRadius: 12 }}
            labelStyle={{ color: paint.mute }}
            itemStyle={{ color: paint.ink }}
            cursor={{ stroke: paint.mute, strokeDasharray: "2 4" }}
            labelFormatter={(at) =>
              range === "1D" || range === "1W"
                ? `${day(Number(at))}, ${hour(Number(at))}`
                : day(Number(at))
            }
            formatter={(value) => formatPercent(Number(value))}
          />
          {LINES.map(({ key, color, dash }, i) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={names[i]}
              stroke={color}
              strokeWidth={2.5}
              strokeDasharray={dash}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
