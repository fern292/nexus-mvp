"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { paidText } from "@/lib/paid-text";
import type { SpentAnswer } from "@/lib/read-spent";

function Totals({ answer }: { answer: SpentAnswer }) {
  const tr = useTr();
  const { paidUsd, givenUsd, thenUsd, nowUsd, spent, unpriced } = answer;
  const facts = [
    [tr("Paid with coins"), paidUsd],
    [tr("Given away"), givenUsd],
  ] as const;
  const more = nowUsd - thenUsd;
  return (
    <section aria-label={tr("Altogether")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <dl className="grid gap-4 sm:grid-cols-2">
        {facts.map(([name, usd]) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-2xl font-medium tabular-nums">{tr.usd(usd)}</dd>
          </div>
        ))}
      </dl>
      {unpriced < spent.length && (
        <p className="text-[0.9375rem] text-soft">
          {Math.abs(more) < 0.01
            ? tr("Those coins would be worth the same today.")
            : more > 0
              ? tr("Those coins would be worth {0} today, {1} more.", tr.usd(nowUsd), tr.usd(more))
              : tr(
                  "Those coins would be worth {0} today, {1} less.",
                  tr.usd(nowUsd),
                  tr.usd(-more)
                )}
          {unpriced > 0 && <> {tr("Coins without a price today aren't in that.")}</>}
        </p>
      )}
    </section>
  );
}

function SpentRow({ trade }: { trade: SpentAnswer["spent"][number] }) {
  const tr = useTr();
  const { coin, spentAs, boughtOn, amount, gainUsd, nowUsd, place } = trade;
  return (
    <li className="flex items-center gap-3 py-3 text-[0.9375rem]">
      <TokenMark contract={coin.contract} coinId={coin.id} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block truncate rounded font-semibold hover:underline"
        >
          {coin.name}
        </Link>
        <p className="text-sm tabular-nums text-mute">
          {tr(
            "{0} {1} {2} on {3}",
            spentAs === "gift" ? tr("Gave away") : tr("Spent"),
            tr.amount(amount),
            coin.symbol,
            tr.day(boughtOn)
          )}
          {place && <> {tr("in {0}", place)}</>}
        </p>
        {spentAs === "paid" && gainUsd !== null && (
          <p className="text-sm text-mute">
            {tr("Gain when you spent them:")} <Change percent={gainUsd} text={tr.gain(gainUsd)} />
          </p>
        )}
      </div>
      <div className="shrink-0 text-right">
        <p className="font-medium tabular-nums">{paidText(tr, trade)}</p>
        {nowUsd !== null && (
          <p className="text-sm tabular-nums text-mute">{tr("{0} today", tr.usd(nowUsd))}</p>
        )}
      </div>
    </li>
  );
}

/** What someone paid with coins and gave away. */
export function SpentView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: SpentAnswer }>("/api/spent");
  const answer = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What did I spend?")}
        subtitle={tr("Coins you paid with or gave away, and what they'd be worth now.")}
      />
      {error && !answer && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!answer && !error && <Skeleton className="h-96" />}
      {answer && answer.spent.length > 0 && (
        <>
          <Totals answer={answer} />
          {answer.years.length > 1 && (
            <Panel title={tr("By year")}>
              <table className="w-full text-[0.9375rem] tabular-nums">
                <thead className="text-left text-sm text-mute">
                  <tr>
                    <th className="pb-2 font-normal">{tr("Year")}</th>
                    <th className="pb-2 text-right font-normal">{tr("Paid with coins")}</th>
                    <th className="pb-2 pl-2 text-right font-normal">{tr("Given away")}</th>
                  </tr>
                </thead>
                <tbody>
                  {answer.years.map(({ year, paidUsd, givenUsd }) => (
                    <tr key={year} className="border-t border-line">
                      <th scope="row" className="py-2.5 text-left font-medium">
                        {year}
                      </th>
                      <td className="py-2.5 text-right">{tr.usd(paidUsd)}</td>
                      <td className="py-2.5 pl-2 text-right">{tr.usd(givenUsd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          )}
          <Panel title={tr("Everything you spent")}>
            <ul className="divide-y divide-line">
              {answer.spent.map((trade) => (
                <SpentRow key={trade.id} trade={trade} />
              ))}
            </ul>
          </Panel>
        </>
      )}
      {answer && (
        <Panel title={answer.spent.length > 0 ? tr("Add another one") : tr("Nothing here yet")}>
          <p className="max-w-prose text-[0.9375rem] text-soft">
            {tr.rich(
              "Open the coin in your <0>portfolio</0>, choose Add a sale, and say that you paid with the coins or gave them away. If you wrote it down as a sale before, choose Edit next to it.",
              (s) => (
                <Link href="/portfolio" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </Panel>
      )}
      <Panel title={tr("Do I owe tax on this?")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Paying with coins counts as selling them in most countries, for what they were worth that day. So a coffee can have a small gain or loss."
            )}
          </li>
          <li>
            {tr(
              "Giving coins away isn't a sale in the United States, Germany, France and Portugal. In the United Kingdom, Canada, Australia and Brazil it usually is. Spain taxes the gain, but ignores a loss."
            )}
          </li>
          <li>
            {tr(
              "Gifts to a husband, wife or charity often have rules of their own, and there can be a gift tax too."
            )}
          </li>
          <li>
            {tr.rich(
              "The <0>tax report</0> follows these rules for the country you choose.",
              (s) => (
                <Link href="/portfolio/taxes" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
