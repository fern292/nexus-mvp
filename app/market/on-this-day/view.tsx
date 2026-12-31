"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import {
  cardClass,
  Change,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { type DayAnswer, eventsOn, isMonthDay, ON_THIS_DAY } from "@/lib/on-this-day";

const two = (n: number) => String(n).padStart(2, "0");
/** With February 29, as 2024 had one. */
const dateOf = (monthDay: string) => new Date(`2024-${monthDay}T00:00:00Z`);

function Picker({ day, onPick }: { day: string; onPick: (day: string) => void }) {
  const tr = useTr();
  const id = useId();
  const [month, date] = day.split("-").map(Number);
  const nameOf = (m: number) =>
    dateOf(`${two(m)}-01`).toLocaleDateString(tr.locale, { month: "long", timeZone: "UTC" });
  const lastOf = (m: number) => new Date(Date.UTC(2024, m, 0)).getUTCDate();
  return (
    <div className="grid grid-cols-2 gap-4 sm:max-w-md">
      <div>
        <label htmlFor={`${id}-month`} className={askLabel}>
          {tr("Month")}
        </label>
        <Select
          id={`${id}-month`}
          className="w-full"
          value={month}
          onChange={(e) => {
            const next = Number(e.target.value);
            onPick(`${two(next)}-${two(Math.min(date, lastOf(next)))}`);
          }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i + 1}>
              {nameOf(i + 1)}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor={`${id}-day`} className={askLabel}>
          {tr("Day")}
        </label>
        <Select
          id={`${id}-day`}
          className="w-full"
          value={date}
          onChange={(e) => onPick(`${two(month)}-${two(Number(e.target.value))}`)}
        >
          {Array.from({ length: lastOf(month) }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}

function Prices({ answer }: { answer: DayAnswer }) {
  const tr = useTr();
  if (answer.years.length === 0) {
    return <p className="mt-3 text-mute">{tr("There is no price for this day.")}</p>;
  }
  return (
    <table className="mt-3 w-full text-[0.9375rem] tabular-nums">
      <thead>
        <tr className="text-left text-mute">
          <th className="py-2 font-normal">{tr("Year")}</th>
          <th className="py-2 text-right font-normal">{tr("Price")}</th>
          <th className="py-2 text-right font-normal">{tr("Since then")}</th>
        </tr>
      </thead>
      <tbody>
        {answer.years.map(({ day, usd }) => (
          <tr key={day} className="border-t border-line">
            <th scope="row" className="py-2.5 text-left font-normal">
              {day.slice(0, 4)}
            </th>
            <td className="py-2.5 text-right">{tr.price(usd)}</td>
            <td className="py-2.5 text-right">
              <Change percent={(answer.nowUsd / usd - 1) * 100} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** What Bitcoin cost on one day of the year, year after year, and what happened on it. */
export function OnThisDayView({ start, today }: { start: string; today: string }) {
  const tr = useTr();
  const [day, setDay] = useState(start);
  const { data, error } = useApi<{ data: DayAnswer }>(`/api/market/on-this-day?day=${day}`);
  const pick = (next: string) => isMonthDay(next) && setDay(next);
  const nameOf = (monthDay: string) =>
    dateOf(monthDay).toLocaleDateString(tr.locale, {
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
  const { events, before, after } = eventsOn(day);
  // The answer about the day before stays until the next one is there.
  const answer = data?.data.day === day ? data.data : null;
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Bitcoin on this day")}
        subtitle={tr("What it cost on the same date in earlier years, and what happened")}
      >
        <ShareLink path={`${ON_THIS_DAY}?day=${day}`} title={tr("Bitcoin on this day")} />
      </PageHeader>
      <section aria-label={tr("Pick a day")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <Picker day={day} onPick={pick} />
        {day !== today.slice(5) && (
          <button onClick={() => pick(today.slice(5))} className={secondaryButton}>
            {tr("Back to today")}
          </button>
        )}
      </section>
      <section aria-label={tr("What happened")} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">{tr("What happened on {0}", nameOf(day))}</h2>
        {events.length > 0 ? (
          <ul className="space-y-2">
            {events.map((event) => (
              <li key={event.day} className="flex gap-3">
                <span className="font-medium tabular-nums">{event.day.slice(0, 4)}</span>
                <span className="text-soft">{tr(event.text)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-soft">{tr("Nothing big that is on our list.")}</p>
        )}
        <p className="flex flex-wrap gap-2 pt-1">
          <button onClick={() => pick(before)} className={secondaryButton}>
            {tr("Before that: {0}", nameOf(before))}
          </button>
          <button onClick={() => pick(after)} className={secondaryButton}>
            {tr("After that: {0}", nameOf(after))}
          </button>
        </p>
      </section>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">{tr("Bitcoin's price on {0}", nameOf(day))}</h2>
        {answer ? (
          <Prices answer={answer} />
        ) : error ? (
          <div className="mt-3">
            <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
          </div>
        ) : (
          <Skeleton className="mt-3 h-64" />
        )}
      </section>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>{tr("Each price is from around noon in London.")}</li>
          <li>
            {tr(
              "If you show prices in another currency, all of them go by what a dollar costs today."
            )}
          </li>
          <li>{tr("What a price did in the past says nothing about what it does next.")}</li>
        </ul>
      </Panel>
    </div>
  );
}
