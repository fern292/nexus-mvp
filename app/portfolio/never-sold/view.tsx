"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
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
import { errorMessage, type Summary, useApi } from "@/lib/client-api";
import { judge, type NeverSold } from "@/lib/never-sold";
import { gainPercent } from "@/lib/position";

const STEP = 20;

function Verdict({ answer }: { answer: NeverSold }) {
  const tr = useTr();
  const { data: summary } = useApi<Summary>("/api/dashboard/summary");
  const { receivedUsd, nowUsd, better, priced, sales } = answer;
  const more = nowUsd - receivedUsd;
  const verdict = judge(receivedUsd, nowUsd);
  const total = summary?.totalUsd;
  const facts = [
    [tr("You received"), receivedUsd],
    [tr("They'd be worth now"), nowUsd],
  ] as const;
  return (
    <section aria-label={tr("Altogether")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-2xl font-semibold">
        {verdict === "same"
          ? tr("It made no difference.")
          : verdict === "sold"
            ? tr("Selling was the better choice.")
            : tr("Keeping them would have been better.")}
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {facts.map(([name, usd]) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-2xl font-medium tabular-nums">{tr.usd(usd)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[0.9375rem] text-soft">
        {verdict !== "same" && (
          <>
            {more > 0
              ? tr("The coins you sold would be worth {0} more today.", tr.usd(more))
              : tr("The coins you sold would be worth {0} less today.", tr.usd(-more))}{" "}
          </>
        )}
        {priced === 1
          ? better === 1
            ? tr("That one sale turned out well.")
            : null
          : tr("{0} of {1} sales turned out better than keeping the coins.", better, priced)}{" "}
        {total !== undefined &&
          tr(
            "With them you would have {0} in coins now, and not {1}.",
            tr.usd(total + nowUsd),
            tr.usd(total)
          )}
      </p>
      {priced < sales.length && (
        <p className="text-[0.9375rem] text-mute">
          {tr("Coins without a price today aren't in that.")}
        </p>
      )}
    </section>
  );
}

function Coins({ coins }: Pick<NeverSold, "coins">) {
  const tr = useTr();
  return (
    <Panel title={tr("By coin")}>
      <ul className="divide-y divide-line">
        {coins.map(({ coin, amount, receivedUsd, nowUsd }) => (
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
                {tr("Sold {0} {1} for {2}", tr.amount(amount), coin.symbol, tr.usd(receivedUsd))}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-medium tabular-nums">{tr("{0} today", tr.usd(nowUsd))}</p>
              <p className="text-sm">
                <Change percent={gainPercent(nowUsd, receivedUsd)} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Sales({ sales }: Pick<NeverSold, "sales">) {
  const tr = useTr();
  const [shown, setShown] = useState(STEP);
  const said = {
    sold: tr("Good that you sold"),
    kept: tr("Keeping would have been better"),
    same: tr("About the same"),
  };
  return (
    <Panel title={tr("Each sale")}>
      <ul className="divide-y divide-line">
        {sales.slice(0, shown).map(({ id, coin, day, amount, receivedUsd, nowUsd }) => (
          <li
            key={id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-[0.9375rem]"
          >
            <span className="min-w-0">
              {tr("{0} {1} on {2}", tr.amount(amount), coin.symbol || coin.name, tr.day(day))}
              <span className="block text-sm text-mute">
                {nowUsd === null
                  ? tr("There is no price for it today.")
                  : said[judge(receivedUsd, nowUsd)]}
              </span>
            </span>
            <span className="text-right tabular-nums">
              {tr.usd(receivedUsd)}
              {nowUsd !== null && (
                <span className="block text-sm text-mute">{tr("{0} today", tr.usd(nowUsd))}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {sales.length > shown && (
        <button onClick={() => setShown(shown + STEP)} className={`${secondaryButton} mt-3`}>
          {tr("Show more")}
        </button>
      )}
    </Panel>
  );
}

/** What someone's sold coins would be worth, had they kept every one. */
export function NeverSoldView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: NeverSold }>("/api/never-sold");
  const answer = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What if I had never sold?")}
        subtitle={tr("What the coins you sold would be worth if you had kept them.")}
      />
      {error && !answer ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !answer ? (
        <Skeleton className="h-96" />
      ) : answer.sales.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("You have no sales written down, so you kept everything.")}
        </p>
      ) : (
        <>
          {answer.priced > 0 && <Verdict answer={answer} />}
          {answer.coins.length > 1 && <Coins coins={answer.coins} />}
          <Sales sales={answer.sales} />
        </>
      )}
      <Panel title={tr("What this leaves out")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "What you did with the money. If you bought another coin with it, that one may have done better or worse."
            )}
          </li>
          <li>
            {tr(
              "Coins you paid with or gave away. Those are under What did I spend?, as you got something else for them."
            )}
          </li>
          <li>
            {tr(
              "Looking back is easy. Nobody knew the price of today when you sold, and it says nothing about what comes next."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
