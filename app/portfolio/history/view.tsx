"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { useState } from "react";
import { ImportTrades } from "@/components/ImportTrades";
import { Moves } from "@/components/Moves";
import { Icon, TokenMark } from "@/components/icons";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { useApi, type Trade } from "@/lib/client-api";
import { paidText } from "@/lib/paid-text";

const STEP = 50;

function TradeRow({ trade }: { trade: Trade }) {
  const tr = useTr();
  const { coin, kind, isReward, spentAs, boughtOn, amount, gainUsd, place } = trade;
  const isSale = kind === "SELL";
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block truncate rounded font-semibold hover:underline"
        >
          {coin.name}
        </Link>
        <p className="text-sm tabular-nums text-mute">
          {tr(
            "{0} {1} {2} on {3}",
            spentAs === "gift"
              ? tr("Gave away")
              : spentAs
                ? tr("Spent")
                : isSale
                  ? tr("Sold")
                  : isReward
                    ? tr("Received")
                    : tr("Bought"),
            tr.amount(amount),
            coin.symbol,
            tr.day(boughtOn)
          )}
          {place && <> {tr("in {0}", place)}</>}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-medium tabular-nums">{paidText(tr, trade)}</p>
        {isReward && <p className="text-sm text-mute">{tr("reward")}</p>}
        {spentAs === "gift" && <p className="text-sm text-mute">{tr("gift")}</p>}
        {isSale && spentAs !== "gift" && (
          <p className="text-sm">
            {gainUsd === null ? (
              <span className="text-mute">{tr("cost unknown")}</span>
            ) : (
              <Change percent={gainUsd} text={tr.gain(gainUsd)} />
            )}
          </p>
        )}
      </div>
    </li>
  );
}

/** Everything someone bought and sold, also of coins that are gone. */
export function HistoryView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Trade[] }>("/api/purchases");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const trades = data?.data;
  const text = search.trim().toLowerCase();
  const matching = (trades ?? []).filter(({ coin }) =>
    `${coin.name} ${coin.symbol}`.toLowerCase().includes(text)
  );
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Purchases and sales")}
        subtitle={tr("Everything you wrote down or imported. Open a coin to change one.")}
      >
        <ImportTrades />
      </PageHeader>
      <p className="text-[0.9375rem] text-mute">
        {tr.rich(
          "Download <0>everything for Excel</0> with your holdings and what your sales made each year, or <1>only this list as CSV</1>. For taxes in the United States, see the <2>tax report</2>.",
          (s) => (
            <a href="/api/export?as=xlsx" download className={linkClass}>
              {s}
            </a>
          ),
          (s) => (
            <a href="/api/export?as=csv" download className={linkClass}>
              {s}
            </a>
          ),
          (s) => (
            <Link href="/portfolio/taxes" className={linkClass}>
              {s}
            </Link>
          )
        )}
      </p>
      {error && !trades ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !trades ? (
        <Skeleton className="h-96" />
      ) : trades.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "Nothing here yet. Import a file from an exchange such as Coinbase or Kraken, or open a coin in your portfolio to add when you bought it."
          )}
        </p>
      ) : (
        <section aria-label={tr("All purchases and sales")} className={`${cardClass} p-4 sm:p-5`}>
          {trades.length > 10 && (
            <input
              type="search"
              aria-label={tr("Search coins")}
              placeholder={tr("Search by coin")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShown(STEP);
              }}
              className={`${inputClass} mb-3`}
            />
          )}
          {matching.length === 0 && (
            <p className="py-6 text-center text-[0.9375rem] text-mute">
              {tr("No coin matches that.")}
            </p>
          )}
          <ul>
            {matching.slice(0, shown).map((trade) => (
              <TradeRow key={trade.id} trade={trade} />
            ))}
          </ul>
          {matching.length > shown && (
            <button
              onClick={() => setShown(shown + STEP)}
              className={`${secondaryButton} mt-3 w-full`}
            >
              {tr("Show more")}
            </button>
          )}
        </section>
      )}
      {trades && trades.length > 0 && <Moves trades={trades} />}
    </div>
  );
}
