"use client";

import { useTr } from "@/components/Language";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Change } from "@/components/ui";
import type { Mark } from "@/lib/chart-marks";
import type { Mover, Slice } from "@/lib/client-api";
import type { Currency } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import { COVER } from "@/lib/hidden";
import type { Range } from "@/lib/history";
import type { Tr } from "@/lib/language";
import { paint, slicePaints } from "@/lib/theme";

export interface Point {
  at: string;
  totalUsd: number;
}

const dayIn = (locale: string) => (at: number) =>
  new Date(at).toLocaleDateString(locale, { month: "short", day: "numeric" });
const hourIn = (locale: string) => (at: number) =>
  new Date(at).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

const MARKS = {
  BUY: { color: paint.gain, path: "M0-8 8 6H-8Z", word: "Bought" },
  SELL: { color: paint.loss, path: "M0 8-8-6H8Z", word: "Sold" },
};

/** What the triangles on a line mean. Up is bought and down is sold, also without the colors. */
export function MarkLegend({ marks }: { marks: Mark[] }) {
  const tr = useTr();
  const kinds = (["BUY", "SELL"] as const).filter((kind) => marks.some((m) => m.kind === kind));
  return (
    <ul className="flex gap-5 text-sm text-mute">
      {kinds.map((kind) => (
        <li key={kind} className="flex items-center gap-2">
          <svg viewBox="-9 -9 18 18" aria-hidden className="h-3.5 w-3.5">
            <path d={MARKS[kind].path} fill={MARKS[kind].color} />
          </svg>
          {kind === "BUY" ? tr("You bought") : tr("You sold")}
        </li>
      ))}
    </ul>
  );
}

/** The value over time, drawn only from points that were recorded. */
export function ValueChart({
  points,
  range,
  compact = false,
  isPrice = false,
  marks = [],
}: {
  points: Point[];
  range: Range;
  /** The line alone, for a glance. */
  compact?: boolean;
  /** Of one coin, which can cost a tiny part of a cent. */
  isPrice?: boolean;
  /** Purchases and sales to point out on the line. */
  marks?: Mark[];
}) {
  const tr = useTr();
  // Turned around beforehand, so that the steps along the side are round numbers.
  const { perUsd } = tr.currency;
  const say = (amount: number) => (isPrice ? tr.price : tr.usd)(amount / perUsd);
  const data = points.map((p) => ({ at: new Date(p.at).getTime(), amount: p.totalUsd * perUsd }));
  const first = data[0];
  const last = data[data.length - 1];
  const values = data.map((d) => d.amount);
  // Room for all the zeros of a very small price.
  const longest = isPrice ? say(Number(Math.max(...values).toPrecision(3))).length : 0;
  const axisWidth = Math.max(62, Math.min(longest * 8, 132));
  const day = dayIn(tr.locale);
  const hour = hourIn(tr.locale);
  const when = range === "1D" ? hour : day;
  const summary = [
    tr(
      isPrice
        ? "Price from {0} on {1} to {2} now. Lowest {3}, highest {4}."
        : "Value from {0} on {1} to {2} now. Lowest {3}, highest {4}.",
      say(first.amount),
      day(first.at),
      say(last.amount),
      say(Math.min(...values)),
      say(Math.max(...values))
    ),
    ...marks.map((m) => tr(m.kind === "BUY" ? "Bought on {0}." : "Sold on {0}.", day(m.at))),
  ].join(" ");

  return (
    <figure className={compact ? "h-28" : "h-60 xl:h-[17.5rem]"}>
      <figcaption className="sr-only">{summary}</figcaption>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: compact ? 0 : 18, bottom: 0, left: 0 }}
          accessibilityLayer={!compact}
        >
          <defs>
            <linearGradient id="value-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={paint.accent} stopOpacity={0.32} />
              <stop offset="100%" stopColor={paint.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          {!compact && <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />}
          <XAxis
            dataKey="at"
            type="number"
            scale="time"
            hide={compact}
            domain={["dataMin", "dataMax"]}
            tickFormatter={when}
            tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
            tickLine={false}
            axisLine={false}
            minTickGap={56}
          />
          <YAxis
            hide={compact}
            domain={["auto", "auto"]}
            tickFormatter={(v: number) =>
              !isPrice && tr.isHidden
                ? COVER
                : v.toLocaleString("en-US", {
                    style: "currency",
                    currency: tr.currency.code,
                    ...(isPrice && v < 10_000
                      ? { maximumSignificantDigits: 4 }
                      : { notation: "compact", maximumFractionDigits: isPrice ? 2 : 1 }),
                  })
            }
            tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
            tickLine={false}
            axisLine={false}
            width={axisWidth}
          />
          {!compact && (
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
              formatter={(value) => [say(Number(value)), tr(isPrice ? "Price" : "Value")]}
            />
          )}
          <Area
            type="monotone"
            dataKey="amount"
            stroke={paint.accent}
            strokeWidth={2.5}
            fill="url(#value-fill)"
            isAnimationActive={false}
          />
          {!compact && (
            <ReferenceDot x={last.at} y={last.amount} r={5} fill={paint.accent} stroke="none" />
          )}
          {marks.map((mark) => (
            <ReferenceDot
              key={mark.id}
              x={mark.at}
              y={mark.usd * perUsd}
              shape={({ cx, cy }: { cx?: number; cy?: number }) => (
                <path
                  d={MARKS[mark.kind].path}
                  transform={`translate(${cx} ${cy})`}
                  fill={MARKS[mark.kind].color}
                  stroke={paint.rail}
                  strokeWidth={2}
                  paintOrder="stroke"
                  data-mark={mark.kind}
                />
              )}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}

/** Gains to the right of the line and losses to the left, on one scale. */
export function MoverBars({ movers }: { movers: Mover[] }) {
  const tr = useTr();
  const largest = Math.max(...movers.map((m) => Math.abs(m.gainUsd)));
  return (
    <ul>
      {movers.map((m) => (
        <li key={m.contract} className="flex h-10 items-center gap-3 text-[0.9375rem]">
          <span className="w-14 truncate font-semibold" title={m.name}>
            {m.symbol}
          </span>
          <span aria-hidden className="relative h-full min-w-0 flex-1">
            <span className="absolute inset-y-0 left-1/2 w-px bg-edge/50" />
            <span
              className={`absolute top-1/2 h-3.5 -translate-y-1/2 rounded ${
                m.gainUsd > 0 ? "left-1/2 ml-0.5 bg-gain" : "right-1/2 mr-0.5 bg-loss"
              }`}
              style={{ width: `${Math.max(1.5, (Math.abs(m.gainUsd) / largest) * 48)}%` }}
            />
          </span>
          <span className="w-24 text-right font-mono text-sm">
            <Change percent={m.change24h} text={tr.gain(m.gainUsd)} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** What was paid so far, in steps, and what it was worth on those days. */
export function PlanChart({
  points,
  currency,
}: {
  points: Array<{ at: string; paidUsd: number; worthUsd: number }>;
  /** Instead of the one that all of Folioheron is shown in. */
  currency?: Currency;
}) {
  const tr = useTr();
  const { perUsd, code } = currency ?? tr.currency;
  const say = (amount: number) => formatUsd(amount, { code, perUsd: 1 });
  const data = points.map((p) => ({
    at: Date.parse(p.at),
    paid: p.paidUsd * perUsd,
    worth: p.worthUsd * perUsd,
  }));
  const month = (at: number) =>
    new Date(at).toLocaleDateString(tr.locale, {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  const words = { paid: tr("Paid"), worth: tr("Worth") };
  const last = data[data.length - 1];
  return (
    <figure>
      <figcaption className="sr-only">
        {tr(
          "From {0} until now, {1} was paid, and it became worth {2}. The lowest it was worth is {3}, the highest {4}.",
          month(data[0].at),
          say(last.paid),
          say(last.worth),
          say(Math.min(...data.map((d) => d.worth))),
          say(Math.max(...data.map((d) => d.worth)))
        )}
      </figcaption>
      <div className="h-60 xl:h-[17.5rem]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 18, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />
            <XAxis
              dataKey="at"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={month}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              minTickGap={56}
            />
            <YAxis
              domain={[0, "auto"]}
              tickFormatter={(v: number) =>
                v.toLocaleString("en-US", {
                  style: "currency",
                  currency: code,
                  notation: "compact",
                  maximumFractionDigits: 1,
                })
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
              labelFormatter={(at) => tr.day(new Date(Number(at)).toISOString().slice(0, 10))}
              formatter={(value, key) => [say(Number(value)), words[key as keyof typeof words]]}
            />
            <Area
              type="monotone"
              dataKey="worth"
              stroke={paint.accent}
              strokeWidth={2.5}
              fill={paint.accent}
              fillOpacity={0.14}
              isAnimationActive={false}
            />
            <Area
              type="stepAfter"
              dataKey="paid"
              stroke={paint.mute}
              strokeWidth={2}
              strokeDasharray="6 4"
              fill="none"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex gap-5 text-sm text-mute" aria-hidden>
        {(["worth", "paid"] as const).map((key) => (
          <li key={key} className="flex items-center gap-2">
            <svg viewBox="0 0 24 4" className="h-1 w-6">
              <path
                d="M0 2h24"
                stroke={key === "worth" ? paint.accent : paint.mute}
                strokeWidth={3}
                strokeDasharray={key === "paid" ? "6 4" : undefined}
              />
            </svg>
            {words[key]}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Shares of the total as labeled bars, which stay readable with tiny slices. */
/** Names of coins and portfolios stay as they are, only what Folioheron says about them changes. */
function sliceName(name: string, tr: Tr): string {
  const byHand = " (by hand)";
  if (name.endsWith(byHand)) return tr("{0} (by hand)", name.slice(0, -byHand.length));
  return name === "Other" ? tr("Other") : name;
}

export function AllocationBars({ slices }: { slices: Slice[] }) {
  const tr = useTr();
  const total = slices.reduce((sum, s) => sum + s.valueUsd, 0);
  if (total === 0) return <p className="text-mute">{tr("Nothing with a price yet.")}</p>;
  return (
    <ul className="space-y-3.5">
      {slices.map((slice, i) => {
        const percent = (slice.valueUsd / total) * 100;
        return (
          <li key={`${slice.name}-${i}`}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-[0.9375rem]">
              <span className="truncate text-ink">{sliceName(slice.name, tr)}</span>
              <span className="shrink-0 tabular-nums text-mute">
                {tr.usd(slice.valueUsd)} ({percent < 1 ? "<1" : Math.round(percent)}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-raised">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(percent, 0.5)}%`,
                  backgroundColor: slicePaints[i % slicePaints.length],
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
