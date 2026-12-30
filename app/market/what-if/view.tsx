"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { PlanChart } from "@/components/charts";
import { CoinChooser } from "@/components/CoinChooser";
import { CurrencySelect } from "@/components/CurrencyChoice";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  quietButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage } from "@/lib/client-api";
import { formatAmount, formatGain, formatPercent, formatUsd } from "@/lib/format";
import {
  ASKED_COINS,
  type Bought,
  coinQuestion,
  FIRST_DAY,
  followPurchase,
  isAmount,
  isPastDay,
  questionPath,
  type Since,
  yearsBefore,
} from "@/lib/had-bought";
import type { SinceAnswer } from "@/lib/past-price";
import { readNumber } from "@/lib/typed-number";
import { coinPath } from "@/lib/use-market";
import { sinceKey } from "./since-key";

const labelClass = "mb-2 block text-[0.9375rem] font-medium text-soft";
const YEARS_AGO = [1, 3, 5, 10];

function Outcome({
  since,
  coin,
  asked,
}: {
  since: Since;
  coin: SinceAnswer["coin"];
  asked: Bought;
}) {
  const tr = useTr();
  const { amount, code, day } = asked;
  const { coins, each, worth, gain, percent, points } = followPurchase(since, amount);
  // All of this is in that currency already.
  const as = { code, perUsd: 1 };
  const facts = [
    [
      tr("You would have bought"),
      `${formatAmount(coins)} ${coin.symbol.toUpperCase()}`,
      tr("at {0} each", formatUsd(each, as)),
    ],
    [tr("Worth now"), formatUsd(worth, as), formatPercent(percent)],
    [tr("One {0} now", coin.symbol.toUpperCase()), formatUsd(since.now.usd * since.now.perUsd, as)],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="break-words text-2xl font-semibold">
          {tr("{0} would be {1} now", formatUsd(amount, as), formatUsd(worth, as))}
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          <Change percent={gain} text={formatGain(gain, as)} />{" "}
          {tr("since {0}, if you had kept your {1}", tr.day(since.then.day), coin.name)}
        </p>
      </div>
      {since.then.day !== day && (
        <Notice tone="info">
          {tr(
            "There is no price of {0} from {1}. The first one after it is from {2}, so this counts from then.",
            coin.name,
            tr.day(day),
            tr.day(since.then.day)
          )}
        </Notice>
      )}
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map(([label, value, note]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">
              {value}
              {note && <span className="block text-sm font-normal text-mute">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {points.length > 2 && (
        <PlanChart
          currency={as}
          points={points.map((p) => ({ at: p.at, paidUsd: amount, worthUsd: p.worth }))}
        />
      )}
      <p className="text-sm text-mute">
        {tr(
          "This is what happened in the past, without fees and taxes. It says nothing about what comes next."
        )}
      </p>
    </section>
  );
}

/** What an amount of a coin, bought on a day in the past, would be worth now. */
export function HadBoughtView({ start, today }: { start: Bought; today: string }) {
  const tr = useTr();
  const id = useId();
  const [asked, setAsked] = useState(start);
  const [text, setText] = useState(String(start.amount));
  const [day, setDay] = useState(start.day);
  const [isPicking, setPicking] = useState(false);
  const path = sinceKey(asked);
  const { data, error, isPlaceholderData } = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: SinceAnswer }>(path),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60_000,
  });

  const ask = (change: Partial<Bought>) => {
    const next = { ...asked, ...change };
    setAsked(next);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", questionPath(next));
  };
  const chooseDay = (next: string) => {
    setDay(next);
    // While it is being typed, it is a day in the year 2 or 20 for a moment.
    if (isPastDay(next, today)) ask({ day: next });
  };

  const isWrongAmount = !isAmount(readNumber(text));
  const isWrongDay = !isPastDay(day, today);
  const coin = data?.data.coin;
  const isCurrent = data && !isPlaceholderData;
  const others = ASKED_COINS.filter((c) => c.id !== asked.coin);

  const answer = () => {
    if (isWrongAmount) return <Notice tone="warning">{tr("Type a number, such as 100.")}</Notice>;
    if (isWrongDay) {
      return (
        <Notice tone="warning">
          {tr("Choose a day between {0} and today.", tr.day(FIRST_DAY))}
        </Notice>
      );
    }
    if (error && !isCurrent) return <Notice tone="error">{tr.any(errorMessage(error))}</Notice>;
    if (!isCurrent) return <Skeleton className="h-96" />;
    const { since, missing, coin } = data.data;
    if (since) return <Outcome since={since} coin={coin} asked={asked} />;
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {missing === "rate"
          ? tr("There is no exchange rate for that day in this currency. Try US dollars.")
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
            ? tr("What if I had bought {0}?", coin.name)
            : tr("What if I had bought crypto?")
        }
        subtitle={tr("Pick a coin, an amount and a day, and see what it would be worth now")}
      >
        <ShareLink
          path={questionPath(asked)}
          title={
            coin
              ? tr(
                  "What if you had bought {0} of {1} on {2}?",
                  formatUsd(asked.amount, { code: asked.code, perUsd: 1 }),
                  coin.name,
                  tr.day(asked.day)
                )
              : tr("What if I had bought crypto?")
          }
        />
      </PageHeader>
      <section
        aria-label={tr("The purchase")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4`}
      >
        <div>
          <span id={`${id}-coin`} className={labelClass}>
            {tr("Coin")}
          </span>
          <button
            onClick={() => setPicking(true)}
            aria-describedby={`${id}-coin`}
            className={`${inputClass} flex items-center gap-2 text-left`}
          >
            {coin && <TokenMark contract={coin.contract} coinId={coin.id} className="h-6 w-6" />}
            <span className="min-w-0 flex-1 truncate">{coin?.name ?? "…"}</span>
            <span className="text-accent">{tr("Change")}</span>
          </button>
        </div>
        <div>
          <label htmlFor={`${id}-amount`} className={labelClass}>
            {tr("Amount in {0}", asked.code)}
          </label>
          <input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            maxLength={30}
            value={text}
            aria-invalid={isWrongAmount}
            onChange={(e) => {
              setText(e.target.value);
              const amount = readNumber(e.target.value);
              if (isAmount(amount)) ask({ amount });
            }}
            className={inputClass}
          />
        </div>
        <div>
          <span className={labelClass} aria-hidden>
            {tr("Currency")}
          </span>
          <CurrencySelect
            label={tr("Currency")}
            value={asked.code}
            onChoose={(code) => ask({ code })}
            className="w-full"
          />
        </div>
        <div>
          <label htmlFor={`${id}-day`} className={labelClass}>
            {tr("Bought on")}
          </label>
          <input
            id={`${id}-day`}
            type="date"
            min={FIRST_DAY}
            max={today}
            value={day}
            aria-invalid={isWrongDay}
            onChange={(e) => chooseDay(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-4">
          {YEARS_AGO.map((years) => (
            <button
              key={years}
              onClick={() => chooseDay(yearsBefore(today, years))}
              aria-pressed={day === yearsBefore(today, years)}
              className={quietButton}
            >
              {years === 1 ? tr("1 year ago") : tr("{0} years ago", years)}
            </button>
          ))}
        </div>
      </section>
      {answer()}
      <nav aria-label={tr("Other coins")} className="flex flex-wrap gap-x-6 gap-y-2">
        {coin && (
          <Link href={coinPath(coin)} className={linkClass}>
            {tr("More about {0}", coin.name)}
          </Link>
        )}
        {others.map((c) => (
          <Link key={c.id} href={coinQuestion(c.id)} prefetch={false} className={linkClass}>
            {tr("What if it was {0}?", c.name)}
          </Link>
        ))}
      </nav>
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <CoinChooser
            except={coin?.contract}
            onPick={(picked) => {
              setPicking(false);
              ask({ coin: picked.id ?? picked.contract });
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
