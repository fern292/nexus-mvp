"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatPercent, formatUsd } from "@/lib/format";
import type { InflationAnswer } from "@/lib/inflation";

function Answer({ answer: { report, month, rose } }: { answer: InflationAnswer }) {
  const tr = useTr();
  const { gainUsd, rewardsUsd, since, coins, left } = report;
  // Adding up parts can leave a trillionth of a dollar where nothing should be.
  const otherGainUsd = Math.abs(report.otherGainUsd) < 0.005 ? 0 : report.otherGainUsd;
  const lead = gainUsd - otherGainUsd;
  const isAhead = lead >= 0;
  const lastMonth = new Date(month).toLocaleDateString(tr.locale, {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return (
    <>
      <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
        <div>
          <h2 className={`text-2xl font-semibold ${isAhead ? "text-gain" : "text-warn"}`}>
            {isAhead ? tr("Yes, you beat inflation") : tr("No, not so far")}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {isAhead
              ? tr("You made {0} more than it took to keep up with prices.", tr.usd(lead))
              : tr("You are {0} short of what it took to keep up with prices.", tr.usd(-lead))}
          </p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{tr("Your coins made")}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">
              <Change percent={gainUsd} text={tr.gain(gainUsd)} />
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{tr("Keeping up with prices took")}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{tr.usd(otherGainUsd)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">
              {tr("Prices in the shops since {0}", tr.day(since))}
            </dt>
            <dd className="text-xl font-medium tabular-nums">{formatPercent(rose)}</dd>
          </div>
        </dl>
        {rose > 0 && (
          <p className="text-[0.9375rem] text-soft">
            {tr("What cost $100 back then costs {0} now.", formatUsd(100 + rose))}
          </p>
        )}
      </section>
      <Panel title={tr("Coin by coin")}>
        <p className="mb-2 text-[0.9375rem] text-mute">
          {tr("How far each coin is ahead of rising prices, or behind.")}
        </p>
        <ul className="divide-y divide-line">
          {coins.map((c) => {
            const ahead = c.gainUsd - c.otherGainUsd;
            return (
              <li key={c.coin.contract} className="flex items-center gap-3 py-3">
                <TokenMark contract={c.coin.contract} coinId={c.coin.id} />
                <Link
                  href={`/portfolio/${encodeURIComponent(c.coin.contract)}`}
                  className="min-w-0 flex-1 break-words font-medium hover:underline"
                >
                  {c.coin.name}
                </Link>
                <span className="shrink-0 font-medium tabular-nums">
                  <Change percent={ahead} text={tr.gain(ahead)} />
                </span>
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
              "For each purchase, Folioheron looks at how much prices rose since that month. Your coins had to grow by as much, or your money buys less than before."
            )}
          </li>
          <li>
            {tr(
              "These are prices in American shops, up to {0}. In other countries they rose more or less.",
              lastMonth
            )}
          </li>
          {rewardsUsd > 0 && (
            <li>
              {tr(
                "Rewards and staking cost you nothing, so all they are worth counts as a gain here."
              )}
            </li>
          )}
          <li>
            {tr("Taxes aren't taken off. They can be owed on gains that only kept up with prices.")}
          </li>
          <li>
            {tr(
              "The numbers are the consumer price index of the U.S. Bureau of Labor Statistics, through the Federal Reserve Bank of St. Louis. Folioheron uses the FRED® API but is not endorsed or certified by that bank."
            )}
          </li>
        </ul>
      </Panel>
    </>
  );
}

/** Whether someone's coins grew faster than prices in the shops. */
export function InflationView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: InflationAnswer | null }>("/api/inflation");
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Did I beat inflation?")}
        subtitle={tr("Whether your coins grew faster than prices in the shops.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : data.data && data.data.report.coins.length > 0 ? (
        <Answer answer={data.data} />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("There is nothing to compare yet. Write down what you bought, and for how much.")}
        </p>
      )}
    </div>
  );
}
