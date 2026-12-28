"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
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
import { type TaxReport, useApi } from "@/lib/client-api";
import { formatAmount, formatGain, formatUsd } from "@/lib/format";
import { addUpLots, addUpRewards, TAX_NOTES } from "@/lib/tax-report";

const STEP = 50;
type Lot = TaxReport["lots"][number];

function LotRow({ lot }: { lot: Lot }) {
  const tr = useTr();
  const {
    coin,
    amount,
    boughtOn,
    soldOn,
    receivedUsd,
    costUsd,
    gainUsd,
    place,
    movedFrom,
    isAssumed,
  } = lot;
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {formatAmount(amount)} {coin.symbol || coin.name}
        </Link>
        <p className="text-sm text-mute">
          {boughtOn && <>{tr("Bought {0},", tr.day(boughtOn))} </>}
          {boughtOn ? tr("sold") : tr("Sold")} {tr.day(soldOn)}
          {place && <> {tr("in {0}", place)}</>}
        </p>
        {movedFrom && (
          <p className="text-sm text-mute">
            {tr(
              "Bought in {0} and moved{1}",
              movedFrom,
              isAssumed && tr(", as far as Nexus can tell")
            )}
          </p>
        )}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">
          {gainUsd === null ? "—" : <Change percent={gainUsd} text={formatGain(gainUsd)} />}
        </p>
        <p className="text-sm text-mute">
          {formatUsd(receivedUsd)}
          {costUsd !== null && <> − {formatUsd(costUsd)}</>}
        </p>
      </div>
    </li>
  );
}

function Lots({ title, note, lots }: { title: string; note: string; lots: Lot[] }) {
  const tr = useTr();
  const [shown, setShown] = useState(STEP);
  if (lots.length === 0) return null;
  return (
    <Panel title={title}>
      <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">{note}</p>
      <ul>
        {lots.slice(0, shown).map((lot, i) => (
          <LotRow key={i} lot={lot} />
        ))}
      </ul>
      {lots.length > shown && (
        <button onClick={() => setShown(shown + STEP)} className={`${secondaryButton} mt-3 w-full`}>
          {tr("Show more")}
        </button>
      )}
    </Panel>
  );
}

function Report({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots } = report;
  const rewards = addUpRewards(report.rewards);
  const income = rewards.reduce((sum, r) => sum + r.usd, 0);
  const short = lots.filter((l) => l.isLong === false);
  const long = lots.filter((l) => l.isLong === true);
  const unknown = lots.filter((l) => l.isLong === null);
  const totals = [
    [tr("Short-term"), tr("Kept for a year or less"), short],
    [tr("Long-term"), tr("Kept for more than a year"), long],
    [tr("Together"), tr("All sales in {0} with a known cost", year), [...short, ...long]],
  ] as const;
  const assumed = lots.filter((l) => l.isAssumed).length;
  return (
    <>
      {assumed > 0 && (
        <Notice tone="info">
          {tr.rich(
            "{0} about coins that were sold somewhere else than they were bought, without a note of the move. Write the move down under <1>Purchases and sales</1> to be sure the right purchase is used.",
            assumed === 1
              ? tr("One line is")
              : tr("{0} lines are", assumed.toLocaleString("en-US")),
            (s) => (
              <Link href="/portfolio/history" className={linkClass}>
                {s}
              </Link>
            )
          )}
        </Notice>
      )}
      <dl className="grid gap-4 sm:grid-cols-3">
        {totals.map(([label, note, own]) => {
          const { gainUsd, receivedUsd, costUsd } = addUpLots([...own]);
          return (
            <div key={label} className={`${cardClass} p-5`}>
              <dt className="font-medium text-soft">{label}</dt>
              <dd>
                <span className="block text-2xl font-medium tabular-nums">
                  {own.length === 0 ? (
                    <span className="text-mute">{tr("None")}</span>
                  ) : (
                    <Change percent={gainUsd} text={formatGain(gainUsd)} />
                  )}
                </span>
                <span className="mt-1 block text-sm tabular-nums text-mute">
                  {own.length === 0
                    ? note
                    : tr("Sold for {0}, cost {1}", formatUsd(receivedUsd), formatUsd(costUsd))}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <Lots
        key={`unknown ${year}`}
        title={tr("Cost unknown")}
        note={tr(
          "No purchase before these sales is written down, so they aren't in the totals. Open the coin and add when you bought it."
        )}
        lots={unknown}
      />
      <Lots
        key={`short ${year}`}
        title={tr("Short-term")}
        note={tr("Coins you kept for a year or less. What you sold them for, less what they cost.")}
        lots={short}
      />
      <Lots
        key={`long ${year}`}
        title={tr("Long-term")}
        note={tr("Coins you kept for more than a year. The US usually taxes these less.")}
        lots={long}
      />
      {rewards.length > 0 && (
        <Panel title={tr("Rewards and staking")}>
          <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
            {tr(
              "{0} came in as rewards in {1}, counted at what they were worth on the day. The US usually taxes that as income.",
              formatUsd(income),
              year
            )}
          </p>
          <ul>
            {rewards.map(({ coin, amount, usd, times }) => (
              <li
                key={coin.contract}
                className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
              >
                <TokenMark contract={coin.contract} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/portfolio/${encodeURIComponent(coin.contract)}`}
                    className="block rounded font-semibold hover:underline"
                  >
                    {formatAmount(amount)} {coin.symbol || coin.name}
                  </Link>
                  <p className="text-sm text-mute">
                    {times === 1 ? tr("Once") : tr("{0} times", times.toLocaleString("en-US"))}
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums">{formatUsd(usd)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

/** What someone sold in a year, worked out the way the United States does it. */
export function TaxView() {
  const tr = useTr();
  const [year, setYear] = useState<number | null>(null);
  const { data, error } = useApi<{ data: TaxReport }>(
    `/api/tax-report${year === null ? "" : `?year=${year}`}`
  );
  const report = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio/history" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Purchases and sales")}
      </Link>
      <PageHeader
        title={tr("US tax report")}
        subtitle={tr(
          "What you made by selling, where the coins you bought first are sold first, and what came in as rewards."
        )}
      >
        {report && report.years.length > 0 && (
          <a href={`/api/export?as=tax&year=${report.year}`} download className={secondaryButton}>
            {tr("Download {0} for Excel", report.year)}
          </a>
        )}
      </PageHeader>
      {report && report.years.length > 1 && (
        <div role="group" aria-label={tr("Year")} className="flex flex-wrap gap-2">
          {report.years.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              aria-pressed={y === report.year}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {y}
            </button>
          ))}
        </div>
      )}
      {error && !report ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !report ? (
        <Skeleton className="h-96" />
      ) : report.years.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "You haven't written down any sales or rewards, so there is nothing to report. Buying coins and keeping them isn't taxed."
          )}
        </p>
      ) : (
        <Report report={report} />
      )}
      <Panel title={tr("Before you use this")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {TAX_NOTES.map((note) => (
            <li key={note}>{tr(note)}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
