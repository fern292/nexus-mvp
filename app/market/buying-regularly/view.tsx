"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, CoinField, MoneyFields } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { PlanOutcome } from "@/components/PlanOutcome";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { EVERY, type Every } from "@/lib/buying-plan";
import {
  PAST_YEARS,
  regularKey,
  type Regularly,
  regularPath,
  regularQuestion,
  timesAsMuch,
} from "@/lib/buying-regularly";
import { api, errorMessage } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import { ASKED_COINS, coinQuestion, isAmount } from "@/lib/had-bought";
import type { RegularAnswer } from "@/lib/past-price";
import { readNumber } from "@/lib/typed-number";
import { coinPath } from "@/lib/use-market";
import { askedOf, askedWith } from "./titles";

/** What buying a coin for the same amount again and again would have made. */
export function RegularView({ start }: { start: Regularly }) {
  const tr = useTr();
  const id = useId();
  const [asked, setAsked] = useState(start);
  const [text, setText] = useState(String(start.amount));
  const path = regularKey(asked);
  const { data, error, isPlaceholderData } = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: RegularAnswer }>(path),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });

  const ask = (change: Partial<Regularly>) => {
    const next = { ...asked, ...change };
    setAsked(next);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", regularPath(next));
  };

  const as = { code: asked.code, perUsd: 1 };
  const coin = data?.data.coin;
  const isCurrent = data && !isPlaceholderData;
  const others = ASKED_COINS.filter((c) => c.id !== asked.coin);

  const answer = () => {
    if (!isAmount(readNumber(text))) {
      return <Notice tone="warning">{tr("Type a number, such as 100.")}</Notice>;
    }
    if (error && !isCurrent) return <Notice tone="error">{tr.any(errorMessage(error))}</Notice>;
    if (!isCurrent) return <Skeleton className="h-96" />;
    const { result, missing, coin } = data.data;
    if (result) {
      const all = timesAsMuch(result, asked.amount);
      return <PlanOutcome result={all} name={coin.name} currency={as} />;
    }
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {missing === "rate"
          ? tr("There are no exchange rates for those days in this currency. Try US dollars.")
          : tr("Nobody recorded prices for this coin in that time.")}
      </p>
    );
  };

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={
          coin && isCurrent
            ? askedOf(tr, coin.name, asked.every)
            : tr("What if I had bought crypto every month?")
        }
        subtitle={tr("See what buying for the same amount, again and again, would have made")}
      >
        <ShareLink
          path={regularPath(asked)}
          title={
            coin
              ? askedWith(tr, formatUsd(asked.amount, as), coin.name, asked.every)
              : tr("What if I had bought crypto every month?")
          }
        />
      </PageHeader>
      <section
        aria-label={tr("The plan")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-5`}
      >
        <CoinField coin={coin} onPick={(coin) => ask({ coin })} />
        <MoneyFields
          label={tr("Each time, in {0}", asked.code)}
          code={asked.code}
          text={text}
          onType={setText}
          onAsk={ask}
        />
        <div>
          <label htmlFor={`${id}-every`} className={askLabel}>
            {tr("How often")}
          </label>
          <Select
            id={`${id}-every`}
            className="w-full"
            value={asked.every}
            onChange={(e) => ask({ every: e.target.value as Every })}
          >
            {(Object.keys(EVERY) as Every[]).map((key) => (
              <option key={key} value={key}>
                {tr(EVERY[key])}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor={`${id}-years`} className={askLabel}>
            {tr("For how long")}
          </label>
          <Select
            id={`${id}-years`}
            className="w-full"
            value={asked.years}
            onChange={(e) => ask({ years: Number(e.target.value) })}
          >
            {PAST_YEARS.map((n) => (
              <option key={n} value={n}>
                {n === 1 ? tr("The last year") : tr("The last {0} years", n)}
              </option>
            ))}
          </Select>
        </div>
      </section>
      {answer()}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        {coin && (
          <>
            <Link
              href={`/portfolio/plan?coin=${encodeURIComponent(coin.contract)}`}
              className={linkClass}
            >
              {tr("Get a reminder to buy")}
            </Link>
            <Link href={coinQuestion(coin.id ?? coin.contract)} className={linkClass}>
              {tr("What if you had bought it years ago?")}
            </Link>
            <Link href={coinPath(coin)} className={linkClass}>
              {tr("More about {0}", coin.name)}
            </Link>
          </>
        )}
        {others.map((c) => (
          <Link key={c.id} href={regularQuestion(c.id)} prefetch={false} className={linkClass}>
            {tr("What if it was {0}?", c.name)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
