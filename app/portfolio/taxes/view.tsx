"use client";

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
import { formatAmount, formatDay, formatGain, formatUsd } from "@/lib/format";
import { addUpLots, addUpRewards, TAX_NOTES } from "@/lib/tax-report";

const STEP = 50;
type Lot = TaxReport["lots"][number];

function LotRow({ lot }: { lot: Lot }) {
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
          {boughtOn && <>Bought {formatDay(boughtOn)}, </>}
          {boughtOn ? "sold" : "Sold"} {formatDay(soldOn)}
          {place && <> in {place}</>}
        </p>
        {movedFrom && (
          <p className="text-sm text-mute">
            Bought in {movedFrom} and moved{isAssumed && ", as far as Nexus can tell"}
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
          Show more
        </button>
      )}
    </Panel>
  );
}

function Report({ report }: { report: TaxReport }) {
  const { year, lots } = report;
  const rewards = addUpRewards(report.rewards);
  const income = rewards.reduce((sum, r) => sum + r.usd, 0);
  const short = lots.filter((l) => l.isLong === false);
  const long = lots.filter((l) => l.isLong === true);
  const unknown = lots.filter((l) => l.isLong === null);
  const totals = [
    ["Short-term", "Kept for a year or less", short],
    ["Long-term", "Kept for more than a year", long],
    ["Together", `All sales in ${year} with a known cost`, [...short, ...long]],
  ] as const;
  const assumed = lots.filter((l) => l.isAssumed).length;
  return (
    <>
      {assumed > 0 && (
        <Notice tone="info">
          {assumed === 1 ? "One line is" : `${assumed.toLocaleString("en-US")} lines are`} about
          coins that were sold somewhere else than they were bought, without a note of the move.
          Write the move down under{" "}
          <Link href="/portfolio/history" className={linkClass}>
            Purchases and sales
          </Link>{" "}
          to be sure the right purchase is used.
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
                    <span className="text-mute">None</span>
                  ) : (
                    <Change percent={gainUsd} text={formatGain(gainUsd)} />
                  )}
                </span>
                <span className="mt-1 block text-sm tabular-nums text-mute">
                  {own.length === 0
                    ? note
                    : `Sold for ${formatUsd(receivedUsd)}, cost ${formatUsd(costUsd)}`}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <Lots
        key={`unknown ${year}`}
        title="Cost unknown"
        note="No purchase before these sales is written down, so they aren't in the totals. Open the coin and add when you bought it."
        lots={unknown}
      />
      <Lots
        key={`short ${year}`}
        title="Short-term"
        note="Coins you kept for a year or less. What you sold them for, less what they cost."
        lots={short}
      />
      <Lots
        key={`long ${year}`}
        title="Long-term"
        note="Coins you kept for more than a year. The US usually taxes these less."
        lots={long}
      />
      {rewards.length > 0 && (
        <Panel title="Rewards and staking">
          <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
            {formatUsd(income)} came in as rewards in {year}, counted at what they were worth on the
            day. The US usually taxes that as income.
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
                    {times === 1 ? "Once" : `${times.toLocaleString("en-US")} times`}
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
  const [year, setYear] = useState<number | null>(null);
  const { data, error } = useApi<{ data: TaxReport }>(
    `/api/tax-report${year === null ? "" : `?year=${year}`}`
  );
  const report = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio/history" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        Purchases and sales
      </Link>
      <PageHeader
        title="US tax report"
        subtitle="What you made by selling, where the coins you bought first are sold first, and what came in as rewards."
      >
        {report && report.years.length > 0 && (
          <a href={`/api/export?as=tax&year=${report.year}`} download className={secondaryButton}>
            Download {report.year} for Excel
          </a>
        )}
      </PageHeader>
      {report && report.years.length > 1 && (
        <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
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
        <Notice tone="error">{error.message}</Notice>
      ) : !report ? (
        <Skeleton className="h-96" />
      ) : report.years.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          You haven&apos;t written down any sales or rewards, so there is nothing to report. Buying
          coins and keeping them isn&apos;t taxed.
        </p>
      ) : (
        <Report report={report} />
      )}
      <Panel title="Before you use this">
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {TAX_NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
