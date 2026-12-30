"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { useMemo } from "react";
import { TokenMark } from "@/components/icons";
import { Change, linkClass, Panel } from "@/components/ui";
import type { MarketCoin, MarketTotals } from "@/lib/client-api";
import { coinPath } from "@/lib/use-market";
import { MOOD } from "@/lib/mood";
import { describeMood, findMovers, MIN_VOLUME_USD } from "@/lib/market-movers";

const SHOWN = 5;

function Movers({ title, coins }: { title: string; coins: MarketCoin[] }) {
  const tr = useTr();
  return (
    <Panel title={title} aside={<span className="hidden sm:inline">{tr("24 hours")}</span>}>
      {coins.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">{tr("None right now.")}</p>
      ) : (
        <ul className="space-y-3">
          {coins.map((coin, i) => (
            <li
              key={coin.contract}
              // Two of these lists share the width of a phone.
              className={`items-center gap-2.5 text-[0.9375rem] ${i < 3 ? "flex" : "hidden sm:flex"}`}
            >
              <TokenMark
                contract={coin.contract}
                coinId={coin.id}
                className="h-7 w-7 sm:h-6 sm:w-6"
              />
              <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-2.5">
                <span className="truncate font-medium sm:flex-1">
                  <Link href={coinPath(coin)} className="rounded hover:underline">
                    <span className="sm:hidden">{coin.symbol}</span>
                    <span className="hidden sm:inline">{coin.name}</span>
                  </Link>
                </span>
                <span className="font-mono text-sm">
                  <Change percent={coin.change24h} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Fact({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-mute">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

const share = (percent: number) => `${percent.toFixed(1)}%`;

/** The whole market at a glance: how large it is, and what moved the most today. */
export function MarketSummary({
  coins,
  totals,
}: {
  coins: MarketCoin[];
  totals: MarketTotals | null;
}) {
  const tr = useTr();
  const { gainers, losers } = useMemo(() => findMovers(coins, SHOWN), [coins]);
  return (
    <section aria-label={tr("The market today")} className="space-y-2">
      <div
        className={`grid grid-cols-2 gap-3 sm:gap-4 ${totals ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}
      >
        {totals && (
          <Panel title={tr("Whole market")} className="col-span-2 lg:col-span-1">
            <dl className="space-y-3 text-[0.9375rem]">
              <Fact label={tr("Market cap")}>
                {tr.usdShort(totals.marketCap)}{" "}
                <span className="ml-1 text-sm">
                  <Change percent={totals.marketCapChange24h} />
                </span>
              </Fact>
              <Fact label={tr("24h volume")}>
                {tr.usdShort(totals.volume24h)}{" "}
                <span className="ml-1 text-sm">
                  <Change percent={totals.volumeChange24h} />
                </span>
              </Fact>
              {totals.bitcoin !== null && (
                <Fact label={tr("Bitcoin's share")}>{share(totals.bitcoin)}</Fact>
              )}
              {totals.ethereum !== null && (
                <Fact label={tr("Ethereum's share")}>{share(totals.ethereum)}</Fact>
              )}
              {totals.mood !== null && (
                <Fact
                  label={
                    <Link href={MOOD} className={linkClass}>
                      {tr("Fear and greed")}
                    </Link>
                  }
                >
                  {tr(
                    "{0} of 100, {1}",
                    Math.round(totals.mood),
                    tr(describeMood(totals.mood)).toLowerCase()
                  )}
                </Fact>
              )}
            </dl>
          </Panel>
        )}
        <Movers title={tr("Top gainers")} coins={gainers} />
        <Movers title={tr("Top losers")} coins={losers} />
      </div>
      <p className="px-1 text-sm text-mute">
        {tr(
          "Gainers and losers are among the 1,000 largest coins, with at least {0} traded in a day.",
          tr.usdShort(MIN_VOLUME_USD)
        )}
      </p>
    </section>
  );
}
