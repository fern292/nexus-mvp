"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  Change,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage } from "@/lib/client-api";
import { every } from "@/lib/in-use";
import type { SharedPortfolio } from "@/lib/shared";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
/** What comes after the # in the address, which browsers keep to themselves. Null on the server. */
const useKey = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => null
  );

function Bar({ percent }: { percent: number }) {
  return (
    <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-raised">
      <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
    </div>
  );
}

function Coins({ coins, restPercent }: Pick<SharedPortfolio, "coins" | "restPercent">) {
  const tr = useTr();
  return (
    <ul aria-label={tr("How it is divided")} className="-my-2 divide-y divide-line">
      {coins.map((coin) => (
        <li key={coin.contract} className="flex items-center gap-3 py-3">
          <TokenMark contract={coin.contract} coinId={coin.id ?? undefined} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate">
                {coin.id ? (
                  <Link
                    href={`/market/${encodeURIComponent(coin.id)}`}
                    className="rounded font-semibold hover:underline"
                  >
                    {coin.name}
                  </Link>
                ) : (
                  <span className="font-semibold">{coin.name}</span>
                )}{" "}
                <span className="text-[0.9375rem] text-mute">{coin.symbol}</span>
              </span>
              <span className="flex shrink-0 items-baseline gap-3 tabular-nums">
                {coin.change24h !== null && (
                  <span className="text-sm">
                    <Change percent={coin.change24h} />
                  </span>
                )}
                <span className="w-12 text-right text-lg font-semibold">{coin.percent}%</span>
              </span>
            </div>
            <Bar percent={coin.percent} />
          </div>
        </li>
      ))}
      {restPercent > 0 && (
        <li className="flex items-baseline justify-between gap-3 py-3 text-soft">
          <span>{tr("Smaller amounts of other coins")}</span>
          <span className="text-lg font-semibold tabular-nums">{restPercent}%</span>
        </li>
      )}
    </ul>
  );
}

/** What someone chose to show of a portfolio, for whoever has the link. */
export function SharedView() {
  const tr = useTr();
  const key = useKey();
  const { data, error } = useQuery({
    queryKey: ["/api/shared", key],
    queryFn: () => api<{ data: SharedPortfolio }>("/api/shared", "POST", { key }),
    enabled: key !== null,
    retry: false,
    refetchInterval: (query) => (query.state.error ? false : every(2 * 60_000)()),
  });
  // Once it is turned off, what was there before goes too.
  const shared = error ? undefined : data?.data;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title={tr("A shared portfolio")}
        subtitle={tr("How it is divided right now, in percent")}
      />
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!shared && !error && <Skeleton className="h-96" />}
      {shared && (
        <>
          {shared.isDemo && (
            <Notice tone="info">
              {tr("This one is from the demo, so its coins are made up.")}
            </Notice>
          )}
          {shared.coins.length > 0 && (
            <dl className={`${cardClass} flex flex-wrap gap-x-10 gap-y-3 p-5 sm:p-6`}>
              <div>
                <dt className="text-[0.9375rem] text-mute">{tr("In 24 hours")}</dt>
                <dd className="text-2xl font-semibold">
                  <Change percent={shared.change24hPercent} />
                </dd>
              </div>
              {shared.gainPercent !== null && (
                <div>
                  <dt className="text-[0.9375rem] text-mute">
                    {tr("Since the coins were bought")}
                  </dt>
                  <dd className="text-2xl font-semibold">
                    <Change percent={shared.gainPercent} />
                  </dd>
                </div>
              )}
            </dl>
          )}
          <Panel title={tr("How it is divided")}>
            {shared.coins.length === 0 ? (
              <p className="text-soft">{tr("There is nothing in it right now.")}</p>
            ) : (
              <Coins coins={shared.coins} restPercent={shared.restPercent} />
            )}
          </Panel>
          <p className="text-[0.9375rem] text-mute">
            {tr(
              "Whoever shared this chose to show percentages only. What someone else has is no advice to buy it."
            )}
          </p>
        </>
      )}
      <section className={`${cardClass} flex flex-wrap items-center gap-4 p-5 sm:p-6`}>
        <p className="min-w-0 flex-1 basis-60">
          {tr("Folioheron shows what your own coins are worth, all in one place. It's free.")}
        </p>
        <Link href="/" className={primaryButton}>
          {tr("Look at Folioheron")}
        </Link>
        <Link href="/market" className={linkClass}>
          {tr("Market Watch")}
        </Link>
      </section>
    </div>
  );
}
