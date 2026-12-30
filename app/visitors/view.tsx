"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cardClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatDay } from "@/lib/format";
import { paint } from "@/lib/theme";
import { NO_SOURCE, OTHER_SOURCE } from "@/lib/visit-sources";
import type { VisitReport } from "@/lib/visits";

const RANGES = [
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
] as const;
const SHOWN = 25;

const NAMES: Record<string, string> = {
  "/": "Home",
  "/portfolio/a-coin": "Portfolio: a coin's page",
  "/shared": "A portfolio someone shared",
  "/market/another-coin": "Market: a coin someone added",
};
const SOURCE_NAMES: Record<string, string> = {
  [NO_SOURCE]: "Unknown: typed in, a bookmark, or an app that doesn't say",
  [OTHER_SOURCE]: "Another website",
};
const nameOf = (page: string) => NAMES[page] ?? page.slice(1);
const total = (days: VisitReport["days"], key: "views" | "visits") =>
  days.reduce((sum, d) => sum + d[key], 0);
const say = (count: number) => count.toLocaleString("en-US");
const shortDay = (day: string) =>
  new Date(day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function Days({ days }: { days: VisitReport["days"] }) {
  const best = days.reduce((a, b) => (b.visits > a.visits ? b : a));
  return (
    <figure>
      <figcaption className="sr-only">
        {`Visits by day. The most were ${say(best.visits)}, on ${formatDay(best.day)}.`}
      </figcaption>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={days} margin={{ top: 10, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />
            <XAxis
              dataKey="day"
              tickFormatter={shortDay}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              contentStyle={{ background: paint.rail, border: "none", borderRadius: 12 }}
              labelStyle={{ color: paint.mute }}
              itemStyle={{ color: paint.ink }}
              cursor={{ fill: paint.line, fillOpacity: 0.5 }}
              labelFormatter={(day) => formatDay(String(day))}
              formatter={(value) => [say(Number(value)), "Visits"]}
            />
            <Bar
              dataKey="visits"
              fill={paint.accent}
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

function Counts({ head, rows }: { head: string; rows: Array<[string, number, number?]> }) {
  const hasViews = rows.some(([, , views]) => views !== undefined);
  const number = "py-2.5 pl-4 text-right tabular-nums";
  return (
    <table className="w-full text-[0.9375rem]">
      <thead className="text-left text-sm text-mute">
        <tr>
          <th className="py-2 font-medium">{head}</th>
          <th className={`${number} font-medium`}>Visits</th>
          {hasViews && <th className={`${number} font-medium`}>Opened</th>}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map(([name, visits, views]) => (
          <tr key={name}>
            <th scope="row" className="break-all py-2.5 text-left font-normal">
              {name}
            </th>
            <td className={number}>{say(visits)}</td>
            {views !== undefined && <td className={number}>{say(views)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** How many come to Folioheron and what they open. The server only answers the owner. */
export function VisitorsView() {
  const [range, setRange] = useState<number>(7);
  const { data, error } = useApi<{ data: VisitReport }>(`/api/visits?days=${range}`);
  const report = data?.data;
  return (
    <div className="space-y-5">
      <PageHeader
        title="Visitors"
        subtitle="How many come, and what they open. Only you can see it."
      >
        <div role="group" aria-label="How far back" className="flex gap-2">
          {RANGES.map(([days, label]) => (
            <button
              key={days}
              onClick={() => setRange(days)}
              aria-pressed={days === range}
              className={`rounded-full px-4 py-2 text-[0.9375rem] font-medium ring-1 ring-inset ${
                days === range
                  ? "bg-raised text-ink ring-accent"
                  : "text-mute ring-edge/60 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </PageHeader>
      {error && !report && (
        <Notice tone="info">
          {errorMessage(error) === "Not found"
            ? "Only the owner of this Folioheron can see its visitors."
            : errorMessage(error)}
        </Notice>
      )}
      {!report && !error && <Skeleton className="h-96" />}
      {report && (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {(
              [
                ["Visits", "visits", "Times someone came from somewhere else"],
                ["Pages opened", "views", "In all those visits together"],
              ] as const
            ).map(([label, key, what]) => (
              <div key={key} className={`${cardClass} p-5 sm:p-6`}>
                <dt className="font-medium text-soft">{label}</dt>
                <dd>
                  <span className="block text-3xl font-medium tabular-nums">
                    {say(total(report.days, key))}
                  </span>
                  <span className="text-[0.9375rem] text-mute">{what}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Panel title="Visits by day">
            {total(report.days, "views") === 0 ? (
              <p className="text-soft">Nobody yet. Counting started when this page was added.</p>
            ) : (
              <>
                <Days days={report.days} />
                <details className="mt-3">
                  <summary className="cursor-pointer text-[0.9375rem] text-accent">
                    Show as a table
                  </summary>
                  <Counts
                    head="Day"
                    rows={report.days
                      .toReversed()
                      .map((d) => [formatDay(d.day), d.visits, d.views])}
                  />
                </details>
              </>
            )}
          </Panel>
          {report.sources.length > 0 && (
            <Panel title="Where they come from">
              <Counts
                head="Website"
                rows={report.sources.map((s) => [SOURCE_NAMES[s.source] ?? s.source, s.visits])}
              />
              <p className="mt-3 text-[0.9375rem] text-mute">
                Many apps don&apos;t say that a visit came from them. Links made with the
                &quot;Share this&quot; button do, so those are counted under where they were posted.
              </p>
            </Panel>
          )}
          {report.pages.length > 0 && (
            <Panel
              title="Pages"
              aside={report.pages.length > SHOWN ? `The ${SHOWN} opened most` : undefined}
            >
              <Counts
                head="Page"
                rows={report.pages.slice(0, SHOWN).map((p) => [nameOf(p.page), p.visits, p.views])}
              />
            </Panel>
          )}
          <p className="text-[0.9375rem] text-mute">
            Folioheron doesn&apos;t know who anyone is, so someone who comes back tomorrow is
            another visit. Your own visits aren&apos;t counted while you&apos;re signed in with your
            wallet, and neither are programs that say they are one. Days begin at midnight UTC.
          </p>
        </>
      )}
    </div>
  );
}
