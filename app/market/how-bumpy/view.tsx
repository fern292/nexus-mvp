"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { CoinField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import {
  BIG_MOVE,
  type Bumps,
  type BumpsAnswer,
  bumpsKey,
  bumpyPath,
  YARDSTICK,
} from "@/lib/bumps";
import { api, errorMessage } from "@/lib/client-api";
import { moneyAmounts } from "@/lib/convert";
import { formatPercent, formatUsd } from "@/lib/format";
import { ASKED_COINS } from "@/lib/had-bought";
import type { Tr } from "@/lib/language";
import { coinPath } from "@/lib/use-market";

const size = (percent: number) => formatPercent(Math.abs(percent)).replace("+", "");
/** Closer to Bitcoin than this, up or down, is about the same. */
const SAME = 0.15;

/** How it moves on a usual day, next to Bitcoin where that is known. */
function sayUsual(name: string, own: Bumps, bitcoin: Bumps | null, tr: Tr): string {
  const usual = tr("On a usual day {0} moves {1}, up or down.", name, size(own.usual));
  if (!bitcoin || bitcoin.usual === 0) return usual;
  const times = own.usual / bitcoin.usual;
  const next =
    Math.abs(times - 1) <= SAME
      ? tr("That is about as much as Bitcoin.")
      : times > 1
        ? tr("That is {0} times as much as Bitcoin.", times.toFixed(1))
        : tr("That is less than Bitcoin, which moves {0}.", size(bitcoin.usual));
  return `${usual} ${next}`;
}

function Answer({ answer }: { answer: BumpsAnswer }) {
  const tr = useTr();
  const { coin, own, bitcoin } = answer;
  if (!own) {
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {tr("Too few prices of {0} are known to say how bumpy it is.", coin.name)}
      </p>
    );
  }
  const amount = moneyAmounts(tr.currency)[3];
  const money = (percent: number) =>
    formatUsd(amount * (1 + percent / 100), { code: tr.currency.code, perUsd: 1 });
  const rows: Array<[label: string, read: (b: Bumps) => [value: string, below?: string]]> = [
    [tr("Usual day"), (b) => [size(b.usual)]],
    [tr("Best day"), (b) => [formatPercent(b.best.percent), tr.day(b.best.day)]],
    [tr("Worst day"), (b) => [formatPercent(b.worst.percent), tr.day(b.worst.day)]],
    [
      tr("Deepest fall"),
      (b) =>
        b.fall
          ? [
              formatPercent(b.fall.percent),
              tr("From {0} to {1}", tr.day(b.fall.from), tr.day(b.fall.to)),
            ]
          : [tr("None")],
    ],
    [
      tr("Days that moved more than {0}", `${BIG_MOVE}%`),
      (b) => [tr("{0} of {1}", b.bigDays, b.days)],
    ],
  ];
  const columns = [{ name: coin.name, bumps: own }];
  if (bitcoin) columns.push({ name: "Bitcoin", bumps: bitcoin });
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <h2 className="break-words text-xl font-medium">{sayUsual(coin.name, own, bitcoin, tr)}</h2>
      <table className="w-full text-[0.9375rem]">
        <caption className="sr-only">{tr("The last year, from day to day")}</caption>
        <thead>
          <tr className="text-mute">
            <td className="py-2" />
            {columns.map(({ name }) => (
              <th key={name} scope="col" className="break-words py-2 pl-4 text-right font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, read]) => (
            <tr key={label} className="border-t border-line align-top">
              <th scope="row" className="py-3 pr-2 text-left font-normal text-soft">
                {label}
              </th>
              {columns.map(({ name, bumps }) => {
                const [value, below] = read(bumps);
                return (
                  <td key={name} className="py-3 pl-4 text-right">
                    <span className="block font-medium tabular-nums">{value}</span>
                    {below && <span className="block text-sm text-mute">{below}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="max-w-prose text-[0.9375rem] text-soft">
        {tr("{0} would have become {1} on the worst day.", money(0), money(own.worst.percent))}{" "}
        {own.fall &&
          tr(
            "Bought at the top, before the deepest fall, it would have gone down to {0}.",
            money(own.fall.percent)
          )}
      </p>
    </section>
  );
}

/** How much a coin moves from day to day, and how deep it fell. */
export function BumpyView({ start }: { start: string }) {
  const tr = useTr();
  const [key, setKey] = useState(start);
  const { data, error } = useQuery({
    queryKey: [bumpsKey(key)],
    queryFn: () => api<{ data: BumpsAnswer }>(bumpsKey(key)),
    staleTime: 60 * 60_000,
  });
  const answer = data?.data;
  const title = answer ? tr("How bumpy is {0}?", answer.coin.name) : tr("How bumpy is a coin?");

  const pick = (coin: string) => {
    setKey(coin);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", bumpyPath(coin));
  };

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader title={title} subtitle={tr("The last year, from day to day")}>
        <ShareLink path={bumpyPath(key)} title={title} />
      </PageHeader>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <CoinField coin={answer?.coin} onPick={pick} />
      </section>
      {answer ? (
        <Answer answer={answer} />
      ) : error ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : (
        <Skeleton className="h-96" />
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Good to know")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "This goes by one price a day in dollars, around noon universal time. Within a day a price can swing further."
            )}
          </li>
          <li>
            {tr(
              "A bumpy coin can fall as fast as it rises. Only put in what you could do without for years."
            )}
          </li>
          <li>{tr("A calm year doesn't promise another one.")}</li>
        </ul>
      </section>
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        {answer && (
          <Link href={coinPath(answer.coin)} className={linkClass}>
            {tr("More about {0}", answer.coin.name)}
          </Link>
        )}
        {answer && answer.coin.id !== YARDSTICK && (
          <Link
            href={`/market/compare?${new URLSearchParams({ a: key, b: YARDSTICK })}`}
            className={linkClass}
          >
            {tr("Compare the two")}
          </Link>
        )}
        {ASKED_COINS.filter(({ id }) => id !== key).map(({ id, name }) => (
          <Link key={id} href={bumpyPath(id)} prefetch={false} className={linkClass}>
            {tr("How bumpy is {0}?", name)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
