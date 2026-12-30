"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, Change, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { byCalendar, byYear, MONTHS, type MonthsAnswer, type YearRow } from "@/lib/months";

/** Short enough for a small field: +5.3%, and +54% from ten on. */
function short(percent: number) {
  const digits = Math.abs(percent) < 9.95 ? 1 : 0;
  const text = percent.toFixed(digits);
  return `${percent > 0 && Number(text) !== 0 ? "+" : ""}${text}%`;
}

/** The larger the move, the stronger the color. The sign says the same without it. */
function tint(percent: number) {
  const size = Math.abs(percent);
  if (size < 0.05) return "bg-raised/60";
  const step = size < 5 ? 0 : size < 15 ? 1 : size < 30 ? 2 : 3;
  return percent < 0
    ? ["bg-loss/10", "bg-loss/20", "bg-loss/30", "bg-loss/40"][step]
    : ["bg-gain/10", "bg-gain/20", "bg-gain/30", "bg-gain/40"][step];
}

const monthName = (month: number, locale: string, length: "short" | "long") =>
  new Date(Date.UTC(2024, month, 1)).toLocaleDateString(locale, { month: length, timeZone: "UTC" });

function Year({ row, current }: { row: YearRow; current: string | undefined }) {
  const tr = useTr();
  const id = `year-${row.year}`;
  return (
    <section aria-labelledby={id} className={`${cardClass} p-4 sm:p-5`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id={id} className="text-lg font-semibold">
          {row.year}
        </h2>
        <p className="text-[0.9375rem]">
          <span className="text-mute">
            {row.isWhole ? tr("The whole year") : tr("These months together")}
          </span>{" "}
          <Change percent={row.total} />
        </p>
      </div>
      <ol className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-12">
        {row.months.map((percent, month) => (
          <li
            key={month}
            className={`rounded-lg px-1 py-2 text-center ${percent === null ? "bg-raised/40" : tint(percent)}`}
          >
            <span className="block text-sm text-soft">{monthName(month, tr.locale, "short")}</span>
            <span className="block font-medium tabular-nums text-ink">
              {percent === null ? "—" : short(percent)}
            </span>
            {current === `${row.year}-${String(month + 1).padStart(2, "0")}` && (
              <span className="block text-xs text-soft">{tr("so far")}</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Calendar({ past }: Pick<MonthsAnswer, "past">) {
  const tr = useTr();
  const head = "py-2 font-normal";
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id="calendar" className="text-lg font-medium">
        {tr("Are some months better than others?")}
      </h2>
      <p className="mt-1 text-[0.9375rem] text-mute">
        {tr(
          "How often each month ended higher, and the change in the middle: as many years were better as were worse. With so few years, chance plays a large part."
        )}
      </p>
      <table aria-labelledby="calendar" className="mt-3 w-full text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className={head}>{tr("Month")}</th>
            <th className={`${head} text-right`}>{tr("Ended higher")}</th>
            <th className={`${head} text-right`}>{tr("In the middle")}</th>
          </tr>
        </thead>
        <tbody>
          {byCalendar(past).map(({ month, up, count, middle }) => (
            <tr key={month} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal first-letter:uppercase">
                {monthName(month, tr.locale, "long")}
              </th>
              <td className="py-2.5 text-right">{tr("{0} of {1} years", up, count)}</td>
              <td className="py-2.5 pl-3 text-right">
                <Change percent={middle} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Summary({ past }: Pick<MonthsAnswer, "past">) {
  const tr = useTr();
  const sorted = [...past].sort((a, b) => a.percent - b.percent);
  const say = (month: string) =>
    new Date(`${month}-01T00:00:00Z`).toLocaleDateString(tr.locale, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const [worst, best] = [sorted[0], sorted.at(-1)!];
  const up = past.filter((m) => m.percent > 0).length;
  const facts = [
    { label: tr("Best month"), ...best },
    { label: tr("Worst month"), ...worst },
  ];
  return (
    <section aria-label={tr("In short")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <p className="text-lg">{tr("Bitcoin ended higher in {0} of {1} months.", up, past.length)}</p>
      <dl className="grid gap-4 sm:grid-cols-2">
        {facts.map(({ label, month, percent }) => (
          <div key={label}>
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd>
              <span className="text-xl font-medium">
                <Change percent={percent} />
              </span>{" "}
              <span className="text-soft">{say(month)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** How each month went for Bitcoin, the newest year first. */
export function MonthsView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: MonthsAnswer }>("/api/market/months");
  const answer = data?.data;
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Bitcoin month by month")}
        subtitle={tr("How much the price rose or fell in each month since 2013")}
      >
        <ShareLink path={MONTHS} title={tr("Bitcoin month by month")} />
      </PageHeader>
      {error && !answer && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!answer && !error && <Skeleton className="h-[36rem]" />}
      {answer && (
        <>
          <Summary past={answer.past} />
          {byYear(answer).map((row) => (
            <Year key={row.year} row={row} current={answer.now?.month} />
          ))}
          <Calendar past={answer.past} />
          <p className="text-sm text-mute">
            {tr(
              "From the first day of a month to the first day of the next, around noon in London. Prices from DefiLlama, and today's from CoinGecko. What happened before says little about what comes next."
            )}
          </p>
        </>
      )}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/market/halving" className={linkClass}>
          {tr("When is the next Bitcoin halving?")}
        </Link>
        <Link href="/market/how-bumpy/bitcoin" className={linkClass}>
          {tr("How bumpy is a coin?")}
        </Link>
        <Link href="/market/what-if/bitcoin" className={linkClass}>
          {tr("What if I had bought?")}
        </Link>
      </nav>
    </div>
  );
}
