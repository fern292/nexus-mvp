"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { CoinField } from "@/components/AskFields";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { ASKED_SMALLER, asLargeAs, largeAsPath, LARGEST_COIN } from "@/lib/as-large-as";
import { api, errorMessage, type CoinPage, type MarketCoin } from "@/lib/client-api";
import { moneyAmounts } from "@/lib/convert";
import { formatAmount, formatUsd } from "@/lib/format";
import { every } from "@/lib/in-use";
import { coinPath } from "@/lib/use-market";

/** One of the largest coins, to hold the asked one against. */
type LargeCoin = Pick<MarketCoin, "id" | "contract" | "name" | "marketCap">;

function useCoin(key: string) {
  return useQuery({
    queryKey: ["/api/market/coins", key],
    queryFn: () => api<{ data: CoinPage }>(`/api/market/coins/${encodeURIComponent(key)}`),
    refetchInterval: every(2 * 60_000),
  });
}

/** How many times as much, such as 4.21 or 1,250. */
const formatTimes = (times: number) =>
  times >= 100
    ? Math.round(times).toLocaleString("en-US")
    : formatAmount(Number(times.toPrecision(3)));

function Answer({ coin, large }: { coin: MarketCoin; large: MarketCoin }) {
  const tr = useTr();
  const answer = asLargeAs(coin, large);
  if (!answer) {
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {tr("Nobody knows how large one of these coins is, so this can't be worked out.")}
      </p>
    );
  }
  const amount = moneyAmounts(tr.currency)[3];
  const inCurrency = { code: tr.currency.code, perUsd: 1 };
  const facts = [
    [tr("Price now"), tr.price(coin.price!)],
    [tr("Market cap of {0}", coin.name), tr.usdShort(coin.marketCap)],
    [tr("Market cap of {0}", large.name), tr.usdShort(large.marketCap)],
    [
      tr("{0} of it would be", formatUsd(amount, inCurrency)),
      formatUsd(amount * answer.times, inCurrency),
    ],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="break-words text-2xl font-semibold">
          {tr("One {0} would cost {1}", coin.name, tr.price(answer.price))}
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr("{0} times today's price", formatTimes(answer.times))}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mute">
        {tr(
          "This is only a sum, with as many coins around as now. It doesn't say that it will happen: most coins never get near the size of the largest ones."
        )}{" "}
        <Link href="/guides/what-is-market-cap" className={linkClass}>
          {tr("What is a market cap?")}
        </Link>
      </p>
    </section>
  );
}

/** The same coin at the size of each of the largest. */
function OtherSizes({ coin, others }: { coin: MarketCoin; others: LargeCoin[] }) {
  const tr = useTr();
  const id = useId();
  const rows = others.flatMap((large) => {
    const answer = asLargeAs(coin, large);
    return answer ? [{ large, ...answer }] : [];
  });
  if (rows.length === 0) return null;
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("{0} at the size of other coins", coin.name)}
      </h2>
      <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className="py-2 font-normal">{tr("As large as")}</th>
            <th className="py-2 text-right font-normal">{tr("Price")}</th>
            <th className="py-2 pl-4 text-right font-normal">{tr("Times today's")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ large, price, times }) => (
            <tr key={large.contract} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-3 text-left font-medium">
                <Link
                  href={largeAsPath(coin.id ?? coin.contract, large.id ?? large.contract)}
                  prefetch={false}
                  className="flex items-center gap-2.5 rounded hover:underline"
                >
                  <TokenMark contract={large.contract} coinId={large.id} className="h-6 w-6" />
                  <span className="min-w-0 break-words">{large.name}</span>
                </Link>
              </th>
              <td className="py-2.5 text-right">{tr.price(price)}</td>
              <td className="py-2.5 pl-4 text-right text-mute">{formatTimes(times)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** What one coin would cost if it was as large as another. */
export function LargeAsView({
  start,
  largest,
}: {
  start: { coin: string; large: string };
  largest: LargeCoin[];
}) {
  const tr = useTr();
  const [asked, setAsked] = useState(start);
  const first = useCoin(asked.coin);
  const second = useCoin(asked.large);
  const coin = first.data?.data.coin;
  const large = second.data?.data.coin;
  const error = (!coin && first.error) || (!large && second.error);
  const path = largeAsPath(asked.coin, asked.large);
  const title =
    coin && large
      ? tr("What if {0} was as large as {1}?", coin.name, large.name)
      : tr("What if a coin was as large as Bitcoin?");

  const ask = (change: Partial<typeof asked>) => {
    const next = { ...asked, ...change };
    setAsked(next);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", largeAsPath(next.coin, next.large));
  };

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={title}
        subtitle={tr("See what one coin would cost at the size of another")}
      >
        <ShareLink path={path} title={title} />
      </PageHeader>
      <section
        aria-label={tr("The two coins")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6`}
      >
        <CoinField coin={coin} except={large?.contract} onPick={(coin) => ask({ coin })} />
        <CoinField
          label={tr("As large as")}
          coin={large}
          except={coin?.contract}
          onPick={(large) => ask({ large })}
        />
      </section>
      {error ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : coin && large ? (
        <>
          <Answer coin={coin} large={large} />
          <OtherSizes
            coin={coin}
            others={largest.filter((c) => ![coin.contract, large.contract].includes(c.contract))}
          />
        </>
      ) : (
        <Skeleton className="h-96" />
      )}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href={largeAsPath(asked.large, asked.coin)} prefetch={false} className={linkClass}>
          {tr("The other way round")}
        </Link>
        <Link
          href={`/market/compare?${new URLSearchParams({ a: asked.coin, b: asked.large })}`}
          className={linkClass}
        >
          {tr("Compare the two")}
        </Link>
        {coin && (
          <Link href={coinPath(coin)} className={linkClass}>
            {tr("More about {0}", coin.name)}
          </Link>
        )}
        {ASKED_SMALLER.filter(({ id }) => id !== asked.coin).map(({ id, name }) => (
          <Link
            key={id}
            href={largeAsPath(id, LARGEST_COIN)}
            prefetch={false}
            className={linkClass}
          >
            {tr("What if it was {0}?", name)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
