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
import { type Rival, RIVALS } from "@/lib/compare";
import { type ComparisonReport, useApi } from "@/lib/client-api";
import { formatGain, formatPercent, formatUsd } from "@/lib/format";

function Side({ label, gainUsd, paidUsd }: { label: string; gainUsd: number; paidUsd: number }) {
  const tr = useTr();
  return (
    <div className={`${cardClass} p-5`}>
      <dt className="font-medium text-soft">{label}</dt>
      <dd>
        <span className="block text-3xl font-medium tabular-nums">
          <Change percent={gainUsd} text={formatGain(gainUsd)} />
        </span>
        <span className="mt-1 block text-[0.9375rem] tabular-nums text-mute">
          {tr(
            "{0} became {1}{2}",
            formatUsd(paidUsd),
            formatUsd(paidUsd + gainUsd),
            paidUsd > 0 && ` (${formatPercent((gainUsd / paidUsd) * 100)})`
          )}
        </span>
      </dd>
    </div>
  );
}

function Report({ report, rival }: { report: ComparisonReport; rival: Rival }) {
  const tr = useTr();
  const name = RIVALS[rival];
  const { paidUsd, gainUsd, otherGainUsd, rewardsUsd, since, coins, left } = report;
  const lead = gainUsd - otherGainUsd;
  const isEven = Math.abs(lead) < 0.01;
  return (
    <>
      <p className="text-2xl font-semibold">
        {isEven ? (
          tr("You did just as well as {0}", name)
        ) : (
          <>
            {tr.rich(
              "You did {0} than {1}",
              <span className={lead > 0 ? "text-gain" : "text-loss"}>
                {formatUsd(Math.abs(lead))} {lead > 0 ? tr("better") : tr("worse")}
              </span>,
              name
            )}
          </>
        )}
        <span className="block text-[0.9375rem] font-normal text-mute">
          {tr("since {0}", tr.day(since))}
        </span>
      </p>
      <dl className="grid gap-4 sm:grid-cols-2">
        <Side label={tr("Your coins")} gainUsd={gainUsd} paidUsd={paidUsd} />
        <Side
          label={tr("The same dollars in {0}", name)}
          gainUsd={otherGainUsd}
          paidUsd={paidUsd}
        />
      </dl>
      <Panel title={tr("Coin by coin")}>
        <p className="mb-2 text-[0.9375rem] text-mute">
          {tr("How far each coin is ahead of {0}, or behind.", name)}
        </p>
        <ul>
          {coins.map((c) => {
            const ahead = c.gainUsd - c.otherGainUsd;
            return (
              <li
                key={c.coin.contract}
                className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
              >
                <TokenMark contract={c.coin.contract} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/portfolio/${encodeURIComponent(c.coin.contract)}`}
                    className="block truncate rounded font-semibold hover:underline"
                  >
                    {c.coin.name}
                  </Link>
                  <p className="text-sm tabular-nums text-mute">
                    {formatGain(c.gainUsd)}, {name} {formatGain(c.otherGainUsd)}
                  </p>
                </div>
                <p className="shrink-0 font-medium">
                  {Math.abs(ahead) < 0.01 ? (
                    <span className="text-mute">{tr("Even")}</span>
                  ) : (
                    <Change percent={ahead} text={formatGain(ahead)} />
                  )}
                </p>
              </li>
            );
          })}
        </ul>
        {left.length > 0 && (
          <p className="mt-3 text-sm text-mute">
            {tr("Left out, as a price or the purchase is missing: {0}.", left.join(", "))}
          </p>
        )}
      </Panel>
      <Panel title={tr("How this works")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Each time you bought a coin, Nexus buys {0} for the same dollars at that day's price. When you sold, it sells that part on the same day.",
              name
            )}
          </li>
          <li>{tr("Coins without a purchase written down don't count on either side.")}</li>
          {rewardsUsd > 0 && (
            <li>
              {tr(
                "Rewards and staking cost you nothing, so all they are worth counts as a gain here. That makes your gain higher than on the portfolio page, where they count at what they were worth when they came in."
              )}
            </li>
          )}
          {rival === "sp500" && (
            <li>
              {tr(
                "The S&P 500 follows 500 large American companies. The numbers are from the end of each trading day, from S&P Dow Jones Indices through the Federal Reserve Bank of St. Louis, and leave out dividends. They go back ten years. Nexus uses the FRED® API but is not endorsed or certified by that bank."
              )}
            </li>
          )}
          <li>{tr("Taxes and what buying {0} would have cost in fees are left out.", name)}</li>
        </ul>
      </Panel>
    </>
  );
}

/** Whether someone would have done better by just buying something else. */
export function CompareView({ hasSp500 }: { hasSp500: boolean }) {
  const tr = useTr();
  const [rival, setRival] = useState<Rival>("bitcoin");
  const { data, error, isPlaceholderData } = useApi<{ data: ComparisonReport | null }>(
    `/api/compare?with=${rival}`
  );
  const rivals = (Object.keys(RIVALS) as Rival[]).filter((r) => r !== "sp500" || hasSp500);
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("How you compare")}
        subtitle={tr("What if you had bought {0} each time instead?", RIVALS[rival])}
      />
      <div role="group" aria-label={tr("Compare with")} className="flex flex-wrap gap-2">
        {rivals.map((r) => (
          <button
            key={r}
            onClick={() => setRival(r)}
            aria-pressed={r === rival}
            className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
          >
            {RIVALS[r].replace("the ", "")}
          </button>
        ))}
      </div>
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !data || isPlaceholderData ? (
        <Skeleton className="h-96" />
      ) : !data.data || data.data.coins.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr.rich(
            "Nexus needs to know when you bought your coins and for how much. Open a coin in your portfolio to add that, or <0>import it from a file</0>.",
            (s) => (
              <Link href="/portfolio/history" className={linkClass}>
                {s}
              </Link>
            )
          )}
        </p>
      ) : (
        <Report report={data.data} rival={rival} />
      )}
    </div>
  );
}
