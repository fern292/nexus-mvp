"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, Change, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatAmount } from "@/lib/format";
import {
  BLOCKS_EACH,
  HALVING,
  type HalvingAnswer,
  MOST_BITCOINS,
  type PastHalving,
} from "@/lib/halving";

const DAY_MS = 86_400_000;

function Countdown({ answer }: { answer: HalvingAnswer }) {
  const tr = useTr();
  const { next, reward, mined, tip } = answer;
  const [openedAt] = useState(() => Date.now());
  const days = Math.max(0, Math.round((next.expectedAt - openedAt) / DAY_MS));
  const done = ((BLOCKS_EACH - next.blocksLeft) / BLOCKS_EACH) * 100;
  const month = new Date(next.expectedAt).toLocaleDateString(tr.locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const facts = [
    [tr("New bitcoins in each block now"), formatAmount(reward)],
    [tr("After it"), formatAmount(next.reward)],
    [tr("Blocks to go"), next.blocksLeft.toLocaleString("en-US")],
    [
      tr("Bitcoins that exist already"),
      tr("{0} of all there will ever be", `${((mined / MOST_BITCOINS) * 100).toFixed(1)}%`),
    ],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <p className="text-3xl font-semibold" suppressHydrationWarning>
          {days === 0
            ? tr("Any hour now")
            : days === 1
              ? tr("In about 1 day")
              : tr("In about {0} days", days.toLocaleString("en-US"))}
        </p>
        <p className="mt-1 text-lg text-soft">{tr("Around {0}", month)}</p>
      </div>
      <div
        role="img"
        aria-label={tr("{0} of the way from the last halving", `${Math.floor(done)}%`)}
        className="h-3 overflow-hidden rounded-full bg-raised"
      >
        <span style={{ width: `${done}%` }} className="block h-full rounded-full bg-accent" />
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mute">
        {tr(
          "It comes with block {0}, and the newest is {1}. Since the last halving a block took {2} minutes on average, so the day can still move.",
          next.height.toLocaleString("en-US"),
          tip.height.toLocaleString("en-US"),
          (next.secondsPerBlock / 60).toFixed(1)
        )}
      </p>
    </section>
  );
}

function Later({ then, later }: { then: number | null; later: number | null }) {
  const tr = useTr();
  if (later === null) return <span className="text-mute">—</span>;
  return (
    <>
      <span className="block font-medium tabular-nums">{tr.price(later)}</span>
      {then !== null && (
        <span className="block text-sm">
          <Change percent={(later / then - 1) * 100} />
        </span>
      )}
    </>
  );
}

function Earlier({ past }: { past: PastHalving[] }) {
  const tr = useTr();
  const cell = "py-3 pl-3 text-right align-top";
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-medium">{tr("What the price did after earlier ones")}</h2>
      <table className="mt-3 w-full text-[0.9375rem]">
        <caption className="sr-only">{tr("What the price did after earlier ones")}</caption>
        <thead>
          <tr className="text-mute">
            <th scope="col" className="py-2 text-left font-medium">
              {tr("Halving")}
            </th>
            <th scope="col" className="hidden py-2 pl-3 text-right font-medium sm:table-cell">
              {tr("Price that day")}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium">
              {tr("A year later")}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-medium">
              {tr("Two years later")}
            </th>
          </tr>
        </thead>
        <tbody>
          {past.map(({ day, reward, price, yearLater, twoYearsLater }) => (
            <tr key={day} className="border-t border-line">
              <th scope="row" className="py-3 text-left align-top font-normal">
                <span className="block font-medium">{tr.day(day)}</span>
                <span className="block text-sm text-mute">
                  {tr("Down to {0} a block", formatAmount(reward))}
                </span>
                {price !== null && (
                  <span className="block text-sm tabular-nums text-mute sm:hidden">
                    {tr.price(price)}
                  </span>
                )}
              </th>
              <td className={`${cell} hidden font-medium tabular-nums sm:table-cell`}>
                {price === null ? <span className="text-mute">—</span> : tr.price(price)}
              </td>
              <td className={cell}>
                <Later then={price} later={yearLater} />
              </td>
              <td className={cell}>
                <Later then={price} later={twoYearsLater} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-mute">
        {tr(
          "Prices around noon, universal time. The first halving was before prices were kept here."
        )}
      </p>
    </section>
  );
}

export function HalvingView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: HalvingAnswer }>("/api/market/halving");
  const answer = data?.data;
  const title = tr("When is the next Bitcoin halving?");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader title={title} subtitle={tr("From then on, half as many new bitcoins are made")}>
        <ShareLink path={HALVING} title={title} />
      </PageHeader>
      {error && !answer && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!answer && !error && <Skeleton className="h-[36rem]" />}
      {answer && (
        <>
          <Countdown answer={answer} />
          <Earlier past={answer.past} />
        </>
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Good to know")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "Computers around the world add a block of transactions about every ten minutes. Whoever finds it gets new bitcoins."
            )}
          </li>
          <li>
            {tr(
              "Every 210,000 blocks, which is about four years, that reward is cut in half. There will never be more than 21 million bitcoins."
            )}
          </li>
          <li>{tr("The bitcoins you have aren't cut in half. Only fewer new ones are added.")}</li>
          <li>
            {tr(
              "Four times are too few to learn a rule from. Everyone knows the date, so the price may already count on it."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/guides/what-is-bitcoin" className={linkClass}>
            {tr("What is Bitcoin?")}
          </Link>
          <Link href="/market/bitcoin" className={linkClass}>
            {tr("More about {0}", "Bitcoin")}
          </Link>
        </p>
      </section>
    </div>
  );
}
