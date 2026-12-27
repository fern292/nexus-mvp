"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { type ComparisonReport, useApi } from "@/lib/client-api";
import { formatDay, formatGain, formatPercent, formatUsd } from "@/lib/format";

function Side({ label, gainUsd, paidUsd }: { label: string; gainUsd: number; paidUsd: number }) {
  return (
    <div className={`${cardClass} p-5`}>
      <dt className="font-medium text-soft">{label}</dt>
      <dd>
        <span className="block text-3xl font-medium tabular-nums">
          <Change percent={gainUsd} text={formatGain(gainUsd)} />
        </span>
        <span className="mt-1 block text-[15px] tabular-nums text-mute">
          {formatUsd(paidUsd)} became {formatUsd(paidUsd + gainUsd)}
          {paidUsd > 0 && ` (${formatPercent((gainUsd / paidUsd) * 100)})`}
        </span>
      </dd>
    </div>
  );
}

function Report({ report }: { report: ComparisonReport }) {
  const { paidUsd, gainUsd, bitcoinGainUsd, rewardsUsd, since, coins, left } = report;
  const lead = gainUsd - bitcoinGainUsd;
  const isEven = Math.abs(lead) < 0.01;
  return (
    <>
      <p className="text-2xl font-semibold">
        {isEven ? (
          "You did just as well as Bitcoin"
        ) : (
          <>
            You did{" "}
            <span className={lead > 0 ? "text-gain" : "text-loss"}>
              {formatUsd(Math.abs(lead))} {lead > 0 ? "better" : "worse"}
            </span>{" "}
            than Bitcoin
          </>
        )}
        <span className="block text-[15px] font-normal text-mute">since {formatDay(since)}</span>
      </p>
      <dl className="grid gap-4 sm:grid-cols-2">
        <Side label="Your coins" gainUsd={gainUsd} paidUsd={paidUsd} />
        <Side label="The same dollars in Bitcoin" gainUsd={bitcoinGainUsd} paidUsd={paidUsd} />
      </dl>
      <Panel title="Coin by coin">
        <p className="mb-2 text-[15px] text-mute">
          How far each coin is ahead of Bitcoin, or behind it.
        </p>
        <ul>
          {coins.map((c) => {
            const ahead = c.gainUsd - c.bitcoinGainUsd;
            return (
              <li
                key={c.coin.contract}
                className="flex items-center gap-3 border-t border-line py-3 text-[15px] first:border-t-0"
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
                    {formatGain(c.gainUsd)}, Bitcoin {formatGain(c.bitcoinGainUsd)}
                  </p>
                </div>
                <p className="shrink-0 font-medium">
                  {Math.abs(ahead) < 0.01 ? (
                    <span className="text-mute">Even</span>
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
            Left out, as a price or the purchase is missing: {left.join(", ")}.
          </p>
        )}
      </Panel>
      <Panel title="How this works">
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[15px] text-mute">
          <li>
            Each time you bought a coin, Nexus buys Bitcoin for the same dollars at that day&apos;s
            price. When you sold, it sells that part on the same day.
          </li>
          <li>Coins without a purchase written down don&apos;t count on either side.</li>
          {rewardsUsd > 0 && (
            <li>
              Rewards and staking cost you nothing, so all they are worth counts as a gain here.
              That makes your gain higher than on the portfolio page, where they count at what they
              were worth when they came in.
            </li>
          )}
          <li>Taxes and what the exchange would have charged for Bitcoin are left out.</li>
        </ul>
      </Panel>
    </>
  );
}

/** Whether someone would have done better by just buying Bitcoin. */
export function CompareView() {
  const { data, error } = useApi<{ data: ComparisonReport | null }>("/api/compare");
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        Portfolio
      </Link>
      <PageHeader
        title="Compared with Bitcoin"
        subtitle="What if you had bought Bitcoin each time instead?"
      />
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : !data.data || data.data.coins.length === 0 ? (
        <p className={`${cardClass} p-6 text-[15px] text-mute`}>
          Nexus needs to know when you bought your coins and for how much. Open a coin in your
          portfolio to add that, or{" "}
          <Link href="/portfolio/history" className={linkClass}>
            import it from a file
          </Link>
          .
        </p>
      ) : (
        <Report report={data.data} />
      )}
    </div>
  );
}
