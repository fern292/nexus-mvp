"use client";

import Link from "next/link";
import { useId } from "react";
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
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import type { Tr } from "@/lib/language";
import { describeMood } from "@/lib/market-movers";
import { type Mood, MOOD, MOOD_PARTS, type MoodPart } from "@/lib/mood";
import { paint, slicePaints } from "@/lib/theme";

const size = (percent: number) => formatPercent(Math.abs(percent)).replace("+", "");
const DAY_MS = 86_400_000;

/** What each part looked at and found, in words. */
function explain(id: MoodPart, value: number, coins: number, tr: Tr): [string, string] {
  switch (id) {
    case "trend":
      return [
        tr("Bitcoin against its own average"),
        value >= 0
          ? tr("It costs {0} more than its average of the last 90 days.", size(value))
          : tr("It costs {0} less than its average of the last 90 days.", size(value)),
      ];
    case "breadth":
      return [
        tr("How many large coins are rising"),
        tr(
          "{0} of the {1} largest cost more than a month ago.",
          Math.round((value / 100) * coins),
          coins
        ),
      ];
    case "calm":
      return [
        tr("How calm it is"),
        value > 100
          ? tr("Bitcoin moved more in the last month than on usual days of the year.")
          : tr("Bitcoin moved less in the last month than on usual days of the year."),
      ];
    case "distance":
      return [
        tr("How far Bitcoin is from its high"),
        value > -0.05
          ? tr("It is at its highest price in a year.")
          : tr("It is {0} below its highest price in a year.", size(value)),
      ];
  }
}

/** A bar from fear to greed, with a mark for where it is. */
function Gauge({ score }: { score: number }) {
  const tr = useTr();
  return (
    <div role="img" aria-label={tr("{0} of 100", Math.round(score))} className="pt-7">
      <div className="relative h-4 rounded-full bg-gradient-to-r from-loss via-warn to-gain">
        <span
          style={{ left: `${Math.min(99, Math.max(1, score))}%` }}
          className="absolute -top-2 h-8 w-2 -translate-x-1/2 rounded-full border-2 border-ground bg-ink"
        />
      </div>
      <div aria-hidden className="mt-3 flex justify-between text-sm text-mute">
        <span>{tr("Fear")}</span>
        <span>{tr("Greed")}</span>
      </div>
    </div>
  );
}

function Parts({ mood }: { mood: Mood }) {
  const tr = useTr();
  const id = useId();
  return (
    <section aria-labelledby={id} className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("What it is made of")}
      </h2>
      <p className="mt-1 text-[0.9375rem] text-mute">
        {tr("Four things count a quarter each, from 0 for fear to 100 for greed.")}
      </p>
      <ul className="mt-3 divide-y divide-line">
        {MOOD_PARTS.map((part) => {
          const { value, score } = mood.parts[part];
          const [title, found] = explain(part, value, mood.coins, tr);
          return (
            <li key={part} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-[0.9375rem] text-soft">{found}</p>
              </div>
              <p className="text-2xl font-medium tabular-nums">{Math.round(score)}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PastYear({ mood }: { mood: Mood }) {
  const tr = useTr();
  const points = [
    ...mood.past.map(({ day, score }) => ({ at: Date.parse(day), score })),
    { at: mood.fetchedAt, score: mood.score },
  ];
  const scoreAgo = (days: number) => {
    const day = new Date(mood.fetchedAt - days * DAY_MS).toISOString().slice(0, 10);
    return mood.past.find((p) => p.day === day)?.score;
  };
  const steps = [
    [tr("A week ago"), scoreAgo(7)],
    [tr("A month ago"), scoreAgo(30)],
    [tr("Half a year ago"), scoreAgo(182)],
  ] as const;
  const scores = points.map((p) => p.score);
  const day = (at: number) =>
    new Date(at).toLocaleDateString(tr.locale, { month: "short", day: "numeric", timeZone: "UTC" });
  if (mood.past.length < 2) return null;
  return (
    <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-lg font-medium">{tr("The last year")}</h2>
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        {steps.map(
          ([label, score]) =>
            score !== undefined && (
              <div key={label}>
                <dt className="text-[0.9375rem] text-mute">{label}</dt>
                <dd className="font-medium">
                  <span className="tabular-nums">{Math.round(score)}</span>,{" "}
                  {tr(describeMood(score))}
                </dd>
              </div>
            )
        )}
      </dl>
      <figure className="h-60 xl:h-[17.5rem]">
        <figcaption className="sr-only">
          {tr(
            "Over the last year it was between {0} and {1}.",
            Math.round(Math.min(...scores)),
            Math.round(Math.max(...scores))
          )}
        </figcaption>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{ top: 10, right: 18, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />
            <ReferenceLine y={50} stroke={paint.mute} />
            <XAxis
              dataKey="at"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={day}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              minTickGap={56}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{ background: paint.rail, border: "none", borderRadius: 12 }}
              labelStyle={{ color: paint.mute }}
              itemStyle={{ color: paint.ink }}
              cursor={{ stroke: paint.mute, strokeDasharray: "2 4" }}
              labelFormatter={(at) => day(Number(at))}
              formatter={(score) =>
                `${Math.round(Number(score))}, ${tr(describeMood(Number(score)))}`
              }
            />
            <Line
              dataKey="score"
              name={tr("Mood")}
              stroke={slicePaints[0]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </figure>
    </section>
  );
}

export function MoodView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Mood }>("/api/market/mood");
  const mood = data?.data;
  const title = tr("Market mood");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("Whether the market looks fearful or greedy, going by prices")}
      >
        <ShareLink path={MOOD} title={tr("Is the crypto market fearful or greedy?")} />
      </PageHeader>
      {error && !mood && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!mood && !error && <Skeleton className="h-[36rem]" />}
      {mood && (
        <>
          <section aria-label={tr("The answer")} className={`${cardClass} p-5 sm:p-6`}>
            <p className="text-3xl font-semibold">{tr(describeMood(mood.score))}</p>
            <p className="mt-1 text-[0.9375rem] text-soft">
              {tr("{0} of 100", Math.round(mood.score))}
              <span className="text-mute" suppressHydrationWarning>
                {" · "}
                {tr("Worked out {0}", tr.ago(new Date(mood.fetchedAt)))}
              </span>
            </p>
            <Gauge score={mood.score} />
          </section>
          <Parts mood={mood} />
          <PastYear mood={mood} />
        </>
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Good to know")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "It says how prices behaved, and not what happens next. It is no sign to buy or sell."
            )}
          </li>
          <li>
            {tr(
              "Others have such a number too, and make it from other things. So theirs can differ."
            )}{" "}
            {typeof mood?.coinGecko === "number" &&
              tr(
                "CoinGecko's, which Market Watch shows as fear and greed, is at {0} now.",
                Math.round(mood.coinGecko)
              )}
          </li>
          <li>
            {tr(
              "Stablecoins and copies of other coins are left out. The line goes by the coins that are large today."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/market/today" className={linkClass}>
            {tr("Crypto today")}
          </Link>
          <Link href="/market/records" className={linkClass}>
            {tr("How far from their record?")}
          </Link>
        </p>
      </section>
    </div>
  );
}
