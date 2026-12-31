"use client";

import Link from "next/link";
import { useId } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import {
  ANSWER_DAYS,
  BITCOIN_SHARE,
  type BitcoinShare,
  type Direction,
  whichWay,
} from "@/lib/bitcoin-share";
import { errorMessage, useApi } from "@/lib/client-api";
import { MOOD } from "@/lib/mood";
import { paint, slicePaints } from "@/lib/theme";

const percent = (n: number) => `${n.toFixed(1)}%`;

const ANSWERS: Record<Direction, { title: string; text: string }> = {
  smaller: {
    title: "Yes, smaller coins are gaining",
    text: "Bitcoin's share went from {0} to {1} in three months. Some call this altcoin season.",
  },
  bitcoin: {
    title: "No, Bitcoin is gaining",
    text: "Bitcoin's share went from {0} to {1} in three months. The others together did worse than Bitcoin.",
  },
  same: {
    title: "Not really, it is about the same",
    text: "Bitcoin's share went from {0} to {1} in three months, which is hardly a change.",
  },
};
const STRETCH_WORDS: Record<number, string> = {
  30: "In the last month",
  90: "In the last three months",
  365: "In the last year",
};

function PastYear({ share }: { share: BitcoinShare }) {
  const tr = useTr();
  const points = [
    ...share.past.map(({ day, share: s }) => ({ at: Date.parse(day), share: s })),
    { at: share.fetchedAt, share: share.now },
  ];
  const all = points.map((p) => p.share);
  const [low, high] = [Math.min(...all), Math.max(...all)];
  const day = (at: number) =>
    new Date(at).toLocaleDateString(tr.locale, { month: "short", day: "numeric", timeZone: "UTC" });
  return (
    <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-lg font-medium">{tr("Bitcoin's share over the last year")}</h2>
      <figure className="h-60 xl:h-[17.5rem]">
        <figcaption className="sr-only">
          {tr("Over the last year it was between {0} and {1}.", percent(low), percent(high))}
        </figcaption>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{ top: 10, right: 18, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={paint.line} strokeDasharray="2 6" vertical={false} />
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
              domain={[Math.floor(low - 1), Math.ceil(high + 1)]}
              allowDecimals={false}
              tickFormatter={(n) => `${n}%`}
              tick={{ fill: paint.mute, fontSize: "0.8125rem" }}
              tickLine={false}
              axisLine={false}
              width={46}
            />
            <Tooltip
              contentStyle={{ background: paint.rail, border: "none", borderRadius: 12 }}
              labelStyle={{ color: paint.mute }}
              itemStyle={{ color: paint.ink }}
              cursor={{ stroke: paint.mute, strokeDasharray: "2 4" }}
              labelFormatter={(at) => day(Number(at))}
              formatter={(value) => percent(Number(value))}
            />
            <Line
              dataKey="share"
              name={tr("Bitcoin's share")}
              stroke={slicePaints[0]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </figure>
      <p className="text-sm text-mute">
        {tr("The scale doesn't start at zero, so small changes look larger.")}
      </p>
    </section>
  );
}

function Stretches({ share }: { share: BitcoinShare }) {
  const tr = useTr();
  const id = useId();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("How many did better than Bitcoin?")}
      </h2>
      <dl aria-labelledby={id} className="mt-4 grid gap-4 sm:grid-cols-3">
        {share.better.map(({ days, count }) => (
          <div key={days} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{tr(STRETCH_WORDS[days])}</dt>
            <dd className="text-xl font-medium tabular-nums">
              {tr("{0} of {1} coins", count, share.others)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Whether Bitcoin or the other coins are gaining. */
export function BitcoinShareView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: BitcoinShare }>("/api/market/bitcoin-share");
  const share = data?.data;
  const answer = share && ANSWERS[whichWay(share)];
  const title = tr("Is money moving to smaller coins?");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("Bitcoin next to the other large coins, also called Bitcoin dominance")}
      >
        <ShareLink path={BITCOIN_SHARE} title={title} />
      </PageHeader>
      {error && !share && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!share && !error && <Skeleton className="h-[36rem]" />}
      {share && answer && (
        <>
          <section aria-label={tr("The answer")} className={`${cardClass} space-y-2 p-5 sm:p-6`}>
            <h2 className="text-2xl font-semibold">{tr(answer.title)}</h2>
            <p className="text-soft">
              {tr(
                answer.text,
                percent(share.better.find((b) => b.days === ANSWER_DAYS)!.share),
                percent(share.now)
              )}
            </p>
            <p className="text-sm text-mute" suppressHydrationWarning>
              {tr("Worked out {0}", tr.ago(new Date(share.fetchedAt)))}
            </p>
          </section>
          <PastYear share={share} />
          <Stretches share={share} />
        </>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Smaller coins usually rise more in good times and fall more in bad ones. Many of those that did well once never came back."
            )}
          </li>
          <li>
            {tr(
              "This is an estimate. It goes by coins that are large today and by how many there are now, so coins that failed since are missing. Stablecoins and copies of other coins don't count."
            )}{" "}
            {typeof share?.ofAll === "number" &&
              tr("Of the whole market, with all of those, Bitcoin is {0}.", percent(share.ofAll))}
          </li>
          <li>
            {tr(
              "It says what prices did, and not what happens next. It is no sign to buy or sell."
            )}{" "}
            <Link href={MOOD} className={linkClass}>
              {tr("Is the market fearful or greedy?")}
            </Link>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
