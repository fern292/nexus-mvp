"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, PageHeader, Panel, secondaryButton } from "@/components/ui";
import {
  CALENDAR,
  type CalendarDay,
  calendarFile,
  comingDays,
  idOf,
  type Kind,
  KINDS,
} from "@/lib/calendar";
import { useApi } from "@/lib/client-api";
import type { HalvingAnswer } from "@/lib/halving";

const DAY_MS = 86_400_000;
const daysUntil = (day: string, today: string) =>
  Math.round((Date.parse(day) - Date.parse(today)) / DAY_MS);

function Month({ month, days, today }: { month: string; days: CalendarDay[]; today: string }) {
  const tr = useTr();
  const id = useId();
  const write = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Date(day).toLocaleDateString(tr.locale, { ...options, timeZone: "UTC" });
  return (
    <section aria-labelledby={id} className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium first-letter:uppercase">
        {write(`${month}-01`, { month: "long", year: "numeric" })}
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {days.map((d) => {
          const left = daysUntil(d.day, today);
          return (
            <li key={`${idOf(d)}${d.title}`} className="flex gap-4 py-4">
              <p className="w-12 shrink-0 text-center">
                <span className="block text-2xl font-semibold tabular-nums">
                  {write(d.day, { day: "numeric" })}
                </span>
                <span className="block text-sm text-mute">
                  {write(d.day, { weekday: "short" })}
                </span>
              </p>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium">{tr(d.title)}</h3>
                <p className="text-[0.9375rem] text-soft">{tr(d.about)}</p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-[0.9375rem] text-mute">
                  <span>
                    {left <= 0
                      ? tr("Today")
                      : left === 1
                        ? tr("Tomorrow")
                        : tr("In {0} days", left.toLocaleString("en-US"))}
                  </span>
                  {d.href && (
                    <Link
                      href={d.href}
                      aria-label={`${tr("Read more")}: ${tr(d.title)}`}
                      className={linkClass}
                    >
                      {tr("Read more")}
                    </Link>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** What is coming up for people with crypto. The server says which day it is, so both agree. */
export function CalendarView({ today }: { today: string }) {
  const tr = useTr();
  const [kind, setKind] = useState<Kind | null>(null);
  const { data } = useApi<{ data: HalvingAnswer }>("/api/market/halving");
  const days = comingDays(today, data?.data.next.expectedAt ?? null).filter(
    (d) => !kind || d.kind === kind
  );
  const months = [...new Set(days.map((d) => d.day.slice(0, 7)))];
  const kinds: Array<[Kind | null, string]> = [
    [null, tr("Everything")],
    ...(Object.keys(KINDS) as Kind[]).map((k): [Kind, string] => [k, tr(KINDS[k])]),
  ];

  function save() {
    const texts = days.map((d) => ({
      ...d,
      id: idOf(d),
      title: tr(d.title),
      about: tr(d.about),
    }));
    const url = URL.createObjectURL(new Blob([calendarFile(texts)], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "crypto-calendar.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Crypto calendar")}
        subtitle={tr("Tax deadlines, interest rates, inflation and the next Bitcoin halving")}
      >
        <ShareLink path={CALENDAR} title={tr("Crypto calendar")} />
      </PageHeader>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={tr("What to show")} className="flex flex-wrap gap-2">
          {kinds.map(([k, label]) => (
            <button
              key={label}
              onClick={() => setKind(k)}
              aria-pressed={k === kind}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {label}
            </button>
          ))}
        </div>
        {days.length > 0 && (
          <button onClick={save} className={secondaryButton}>
            {tr("Add these to my calendar")}
          </button>
        )}
      </div>
      {days.length === 0 && (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("Nothing is known for this yet.")}
        </p>
      )}
      {months.map((month) => (
        <Month
          key={month}
          month={month}
          days={days.filter((d) => d.day.startsWith(month))}
          today={today}
        />
      ))}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "France and Brazil haven't said yet until when their tax returns for 2026 can be sent. In both it is usually in May or early June."
            )}
          </li>
          <li>
            {tr(
              "Days can still move, and some people have more or less time. Check with your tax office before you count on one."
            )}
          </li>
          <li>
            {tr(
              "The button saves a file. Open it, and your phone or computer asks to add the days to your own calendar."
            )}
          </li>
          <li>
            {tr(
              "The days come from the tax offices, the Federal Reserve and the U.S. Bureau of Labor Statistics, as they were at the end of December 2026."
            )}
          </li>
        </ul>
      </Panel>
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/market/halving" className={linkClass}>
          {tr("When is the next Bitcoin halving?")}
        </Link>
        <Link href="/guides" className={linkClass}>
          {tr("Short guides")}
        </Link>
        <Link href="/tools" className={linkClass}>
          {tr("All tools")}
        </Link>
      </nav>
    </div>
  );
}
