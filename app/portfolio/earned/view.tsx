"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { type Earned, EARNED_MONTHS } from "@/lib/earned";

function Totals({ answer }: { answer: Earned }) {
  const tr = useTr();
  const lately = answer.months.reduce((sum, m) => sum + m.usd, 0);
  const facts = [
    [tr("When it came in"), answer.thenUsd],
    [tr("Worth now"), answer.nowUsd],
    [tr("A month, over the last {0}", EARNED_MONTHS), lately / EARNED_MONTHS],
  ] as const;
  return (
    <section aria-label={tr("Altogether")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map(([name, usd]) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-2xl font-medium tabular-nums">{tr.usd(usd)}</dd>
          </div>
        ))}
      </dl>
      {answer.since && (
        <p className="text-[0.9375rem] text-mute">
          {tr("The first reward came in on {0}.", tr.day(answer.since))}
        </p>
      )}
    </section>
  );
}

function Months({ months }: Pick<Earned, "months">) {
  const tr = useTr();
  const most = Math.max(...months.map((m) => m.usd));
  if (most <= 0) return null;
  const name = (month: string) =>
    new Date(`${month}-15T12:00:00Z`).toLocaleDateString(tr.locale, {
      month: "short",
      year: "numeric",
    });
  return (
    <Panel title={tr("The last {0} months", months.length)}>
      <ul className="space-y-1 text-[0.9375rem]">
        {months.toReversed().map(({ month, usd }) => (
          <li key={month} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 py-1">
            <span className="text-mute first-letter:uppercase">{name(month)}</span>
            {/* How long a bar is would give away what is covered. */}
            <span aria-hidden className="h-3">
              {usd > 0 && !tr.isHidden && (
                <span
                  className="block h-3 min-w-1 rounded-r bg-accent"
                  style={{ width: `${(usd / most) * 100}%` }}
                />
              )}
            </span>
            <span className="text-right tabular-nums">{usd > 0 ? tr.usd(usd) : "—"}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Coins({ coins }: Pick<Earned, "coins">) {
  const tr = useTr();
  return (
    <Panel title={tr("By coin")}>
      <ul className="divide-y divide-line">
        {coins.map(({ coin, amount, times, thenUsd, nowUsd }) => (
          <li key={coin.contract} className="flex items-center gap-3 py-3 text-[0.9375rem]">
            <TokenMark contract={coin.contract} coinId={coin.id} />
            <div className="min-w-0 flex-1">
              <Link
                href={`/portfolio/${encodeURIComponent(coin.contract)}`}
                className="block truncate rounded font-semibold hover:underline"
              >
                {coin.name}
              </Link>
              <p className="text-sm tabular-nums text-mute">
                {times === 1
                  ? tr("{0} {1}, in one reward", tr.amount(amount), coin.symbol)
                  : tr("{0} {1}, in {2} rewards", tr.amount(amount), coin.symbol, times)}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-medium tabular-nums">{tr.usd(thenUsd)}</p>
              {nowUsd !== null && (
                <p className="text-sm tabular-nums text-mute">{tr("{0} today", tr.usd(nowUsd))}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Years({ years }: Pick<Earned, "years">) {
  const tr = useTr();
  if (years.length < 2) return null;
  return (
    <Panel title={tr("By year")}>
      <dl className="divide-y divide-line text-[0.9375rem]">
        {years.map(({ year, usd }) => (
          <div key={year} className="flex justify-between gap-4 py-2.5">
            <dt className="font-medium">{year}</dt>
            <dd className="tabular-nums">{tr.usd(usd)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

/** What someone's coins brought in by themselves: rewards and staking. */
export function EarnedView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Earned }>("/api/earned");
  const answer = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What have my coins earned?")}
        subtitle={tr("Your rewards and staking, by month and by coin.")}
      />
      {error && !answer ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !answer ? (
        <Skeleton className="h-96" />
      ) : answer.coins.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("You have no rewards written down yet.")}
        </p>
      ) : (
        <>
          <Totals answer={answer} />
          <Months months={answer.months} />
          <Coins coins={answer.coins} />
          <Years years={answer.years} />
        </>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "To write one down, open the coin in your portfolio, choose Add a purchase and say that it was a reward. Files from exchanges bring theirs along."
            )}
          </li>
          <li>
            {tr(
              "Some coins, such as stETH, grow by themselves in your wallet. That isn't here, as nothing says when it came in."
            )}
          </li>
          <li>
            {tr(
              "In many countries a reward counts as income on the day you get it, for what it was worth then."
            )}{" "}
            <Link href="/portfolio/taxes" className={linkClass}>
              {tr("Tax report")}
            </Link>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
