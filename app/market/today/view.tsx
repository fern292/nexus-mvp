"use client";

import Link from "next/link";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MoveText } from "@/components/MoveText";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, Change, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, type MarketCoin, useApi } from "@/lib/client-api";
import { famousOwner } from "@/lib/famous-list";
import { formatPercent } from "@/lib/format";
import { MIN_VOLUME_USD } from "@/lib/market-movers";
import type { Today } from "@/lib/today";
import { coinPath } from "@/lib/use-market";

/** Less than this is as good as nothing. */
const STILL_PERCENT = 0.05;

function Coins({ title, coins }: { title: string; coins: MarketCoin[] }) {
  const tr = useTr();
  return (
    <Panel title={title}>
      {coins.length === 0 ? (
        <p className="text-soft">{tr("None right now.")}</p>
      ) : (
        <ol aria-label={title} className="-my-2 divide-y divide-line">
          {coins.map((coin) => (
            <li key={coin.contract} className="flex items-center gap-3 py-2.5">
              <TokenMark contract={coin.contract} coinId={coin.id} />
              <span className="min-w-0 flex-1">
                <Link
                  href={coinPath(coin)}
                  prefetch={false}
                  className="block truncate rounded font-semibold hover:underline"
                >
                  {coin.name}
                </Link>
                <span className="block text-[0.9375rem] text-mute">{coin.symbol}</span>
              </span>
              <span className="text-right">
                <span className="block font-mono text-[0.9375rem] tabular-nums">
                  {tr.price(coin.price)}
                </span>
                <span className="block font-mono text-sm">
                  <Change percent={coin.change24h} />
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

/** The day in a sentence or two, for who doesn't want to read tables. */
function InWords({ totals, largest }: Pick<Today, "totals" | "largest">) {
  const tr = useTr();
  const bitcoin = largest.find((c) => c.id === "bitcoin");
  const size = (percent: number) => formatPercent(Math.abs(percent)).replace("+", "");
  const market = () => {
    if (!totals) return null;
    const worth = tr.usdShort(totals.marketCap);
    const change = totals.marketCapChange24h;
    if (change === null || Math.abs(change) < STILL_PERCENT) {
      return tr("All coins together are worth {0}, about the same as a day ago.", worth);
    }
    return change > 0
      ? tr("All coins together are worth {0}, {1} more than a day ago.", worth, size(change))
      : tr("All coins together are worth {0}, {1} less than a day ago.", worth, size(change));
  };
  const first = () => {
    if (!bitcoin || bitcoin.price === null || bitcoin.change24h === null) return null;
    const [price, change] = [tr.price(bitcoin.price), bitcoin.change24h];
    if (Math.abs(change) < STILL_PERCENT) return tr("Bitcoin hardly moved, at {0}.", price);
    return change > 0
      ? tr("Bitcoin went up {0}, to {1}.", size(change), price)
      : tr("Bitcoin went down {0}, to {1}.", size(change), price);
  };
  const said = [market(), first()].filter(Boolean);
  if (said.length === 0) return null;
  return <p className={`${cardClass} p-5 text-lg sm:p-6`}>{said.join(" ")}</p>;
}

export function TodayView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Today }>("/api/market/today");
  const today = data?.data;
  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Crypto today")}
        subtitle={today ? tr.day(today.fetchedAt.slice(0, 10)) : tr("The last 24 hours")}
      >
        <Link href="/market" className={linkClass}>
          {tr("Market Watch")}
        </Link>
        <ShareLink path="/market/today" title={tr("Crypto today: biggest winners and losers")} />
      </PageHeader>
      {error && !today && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!today && !error && <Skeleton className="h-96" />}
      {today && (
        <>
          <InWords totals={today.totals} largest={today.largest} />
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Coins title={tr("Biggest winners")} coins={today.gainers} />
            <Coins title={tr("Biggest losers")} coins={today.losers} />
            <Coins title={tr("The largest coins")} coins={today.largest} />
            <Panel title={tr("What famous wallets moved")}>
              {today.moves.length === 0 ? (
                <p className="text-soft">{tr("No move of $1 million or more in the last day.")}</p>
              ) : (
                <ul
                  aria-label={tr("What famous wallets moved")}
                  className="-my-2 divide-y divide-line"
                >
                  {today.moves.map((move) => (
                    <li key={move.id} className="flex items-center gap-3 py-2.5">
                      <TokenMark contract={move.contract} />
                      <span className="min-w-0 flex-1">
                        <Link
                          href={`/market/famous-wallets/${move.famousId}`}
                          prefetch={false}
                          className="rounded font-semibold hover:underline"
                        >
                          {famousOwner(move.famousId)?.name}
                        </Link>
                        <span className="block text-[0.9375rem] text-soft">
                          <MoveText move={move} />
                        </span>
                      </span>
                      <span suppressHydrationWarning className="text-right text-sm text-mute">
                        {tr.ago(move.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4">
                <Link href="/market/big-moves" className={linkClass}>
                  {tr("Latest big moves")}
                </Link>
              </p>
            </Panel>
          </div>
          <p className="text-[0.9375rem] text-mute">
            {tr(
              "Winners and losers are among the 1,000 largest coins, with at least {0} traded in a day. Changes are over the last 24 hours.",
              tr.usdShort(MIN_VOLUME_USD)
            )}{" "}
            {tr("A coin that rose a lot can fall just as fast. This is no advice to buy or sell.")}
          </p>
        </>
      )}
    </div>
  );
}
