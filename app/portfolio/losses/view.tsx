"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { type TaxReport, useApi } from "@/lib/client-api";
import type { NamedCoin } from "@/lib/coin-names";
import { partWithMostLoss, spreadLoss } from "@/lib/losses";
import { addUpLots } from "@/lib/tax-report";
import { sellPart, type Outcome, type Sellable } from "@/lib/what-if";

type Coin = Sellable<NamedCoin>;

const NOTES = [
  "A sale has to happen by December 31 to count for this year.",
  "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss.",
  "Think before you buy the same coin back. US law still let such a loss count in December 2026. A bill in Congress would stop that when you buy the coin within 30 days before or after the sale, and it would reach back to sales after September 14, 2026. Waiting 31 days avoids the question.",
  "Losses first count against gains of the same year, then against up to $3,000 of other income, or $1,500 if you're married and file separately. What is left counts in later years.",
  "Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently.",
  "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
];

function CoinRow({
  item,
  outcome,
  isChosen,
  onToggle,
}: {
  item: Coin;
  outcome: Outcome;
  isChosen: boolean;
  onToggle: () => void;
}) {
  const tr = useTr();
  const { coin, held } = item;
  const { amount, shortUsd, longUsd, receivedUsd } = outcome;
  const symbol = coin.symbol || coin.name;
  const gain = (shortUsd ?? 0) + (longUsd ?? 0);
  const terms = [
    shortUsd !== null && tr("Short-term {0}", tr.dollarGain(shortUsd)),
    longUsd !== null && tr("Long-term {0}", tr.dollarGain(longUsd)),
  ].filter(Boolean);
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <label className="-m-2 cursor-pointer p-2">
        <input
          type="checkbox"
          aria-label={tr("Count {0}", coin.name)}
          checked={isChosen}
          onChange={onToggle}
          className="mt-1.5 h-5 w-5 accent-accent"
        />
      </label>
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {tr.amount(amount)} {symbol}
        </Link>
        <p className="text-sm text-mute">
          {amount < held * 0.999999
            ? tr("Of the {0} {1} you have", tr.amount(held), symbol)
            : tr("All you have")}
        </p>
        <p className="text-sm text-mute">{terms.join(" · ")}</p>
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">
          <Change percent={gain} text={tr.dollarGain(gain)} />
        </p>
        <p className="text-sm text-mute">{tr("You'd get {0}", tr.dollars(receivedUsd))}</p>
      </div>
    </li>
  );
}

function Losses({ all, report, year }: { all: Coin[]; report: TaxReport; year: number }) {
  const tr = useTr();
  const [leftOut, setLeftOut] = useState<string[]>([]);
  const today = new Date().toISOString().slice(0, 10);
  // Without sales this year the report is about an earlier one.
  const sales = report.year === year ? report.lots : [];
  const gainSoFar = addUpLots(sales).gainUsd;
  const rows = all
    .map((item) => ({ item, part: partWithMostLoss(item) }))
    .filter(({ part }) => part > 0)
    .map(({ item, part }) => {
      const outcome = sellPart(item, part, today);
      return { item, outcome, loss: -((outcome.shortUsd ?? 0) + (outcome.longUsd ?? 0)) };
    })
    .sort((a, b) => b.loss - a.loss);
  const chosen = rows.filter(({ item }) => !leftOut.includes(item.coin.contract));
  const loss = chosen.reduce((sum, row) => sum + row.loss, 0);
  const { againstGains, againstIncome, later } = spreadLoss(loss, gainSoFar);
  const cards = [
    [
      tr("Against this year's gains"),
      againstGains,
      gainSoFar > 0
        ? tr("Your sales in {0} made {1} so far", year, tr.dollars(gainSoFar))
        : tr("Your sales in {0} made no gain so far", year),
    ],
    [
      tr("Against other income"),
      againstIncome,
      tr("Such as your salary. Up to $3,000 a year, with losses you already took."),
    ],
    [tr("Left for later years"), later, tr("It counts the same way in the next years")],
  ] as const;
  const withoutCost = sales.some((lot) => lot.gainUsd === null);
  const unknown = all.some((item) => sellPart(item, 1, today).unknownUsd > 0);
  return (
    <>
      {(withoutCost || unknown) && (
        <Notice tone="info">
          {tr(
            "Some of your coins or sales have no purchase written down. Nobody knows what those made or lost, so they aren't counted here."
          )}
        </Notice>
      )}
      {rows.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("None of your coins would sell at a loss today, so there is nothing to use.")}
        </p>
      ) : (
        <>
          <div className={`${cardClass} p-5`}>
            <p className="font-medium text-soft">{tr("Loss you could take today")}</p>
            <p className="text-3xl font-medium tabular-nums">{tr.dollars(loss)}</p>
            <dl className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
              {cards.map(([label, usd, note]) => (
                <div key={label}>
                  <dt className="font-medium text-soft">{label}</dt>
                  <dd>
                    <span className="block text-xl font-medium tabular-nums">
                      {tr.dollars(usd)}
                    </span>
                    <span className="mt-1 block text-sm text-mute">{note}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <Panel title={tr("What you'd sell")}>
            <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
              {tr("Untick a coin you'd rather keep.")}
            </p>
            <ul>
              {rows.map(({ item, outcome }) => {
                const { contract } = item.coin;
                return (
                  <CoinRow
                    key={contract}
                    item={item}
                    outcome={outcome}
                    isChosen={!leftOut.includes(contract)}
                    onToggle={() =>
                      setLeftOut((old) =>
                        old.includes(contract)
                          ? old.filter((c) => c !== contract)
                          : [...old, contract]
                      )
                    }
                  />
                );
              })}
            </ul>
          </Panel>
        </>
      )}
    </>
  );
}

/** Coins that are worth less than they cost, and what selling them would do for US taxes. */
export function LossesView() {
  const tr = useTr();
  const year = new Date().getUTCFullYear();
  const coins = useApi<{ data: Coin[] }>("/api/what-if");
  const report = useApi<{ data: TaxReport }>(`/api/tax-report?year=${year}`);
  const error = (!coins.data && coins.error) || (!report.data && report.error);
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Losses you could use")}
        subtitle={tr(
          "Selling a coin at a loss can lower your US taxes for the year. Here is what you could sell. Nothing is sold."
        )}
      />
      {error ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : coins.data && report.data ? (
        <Losses all={coins.data.data} report={report.data.data} year={year} />
      ) : (
        <Skeleton className="h-96" />
      )}
      <Panel title={tr("Before you use this")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {NOTES.map((note) => (
            <li key={note}>{tr(note)}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
