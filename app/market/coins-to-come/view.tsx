"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import {
  COINS_TO_COME,
  MANY_TO_COME,
  type SupplyCoin,
  type SupplyList,
  toCome,
  worthToCome,
} from "@/lib/supply-list";

const ORDERS = {
  most: "Most still to come first",
  least: "Fewest still to come first",
  largest: "The largest first",
};
type Order = keyof typeof ORDERS;

/** Less than this is as good as nothing. */
const AT_PERCENT = 0.1;

function inOrder(coins: SupplyCoin[], order: Order): SupplyCoin[] {
  if (order === "largest") return coins;
  const way = order === "most" ? -1 : 1;
  return [...coins].sort((a, b) => way * (toCome(a) - toCome(b)));
}

function Row({ coin }: { coin: SupplyCoin }) {
  const tr = useTr();
  const left = toCome(coin);
  const isDone = left < AT_PERCENT;
  const cell = "px-3 py-3 text-right sm:px-5";
  return (
    <tr>
      <th scope="row" className="px-3 py-3 text-left font-normal sm:px-5">
        <span className="flex items-center gap-3">
          <TokenMark contract={coin.contract} coinId={coin.id} />
          <span className="min-w-0">
            <Link
              href={`/market/${encodeURIComponent(coin.id)}`}
              prefetch={false}
              className="block rounded font-semibold hover:underline"
            >
              {coin.name}
            </Link>
            <span className="block text-sm text-mute">
              {coin.symbol}
              {!coin.hasLimit && `, ${tr("no fixed limit")}`}
            </span>
          </span>
        </span>
      </th>
      <td className={cell}>
        <span className="block font-mono tabular-nums">
          {isDone ? "0%" : `${left.toFixed(1)}%`}
        </span>
        <span
          aria-hidden
          className="ml-auto mt-1.5 block h-1.5 w-20 overflow-hidden rounded-full bg-raised sm:w-32"
        >
          <span style={{ width: `${left}%` }} className="block h-full bg-accent" />
        </span>
        {!isDone && (
          <span className="mt-1 block text-sm text-mute">
            {coin.isLocked ? tr("locked for now") : tr("not made yet")}
          </span>
        )}
      </td>
      <td className={`${cell} hidden font-mono tabular-nums sm:table-cell`}>
        {isDone ? "—" : tr.usdShort(worthToCome(coin))}
      </td>
    </tr>
  );
}

/** The largest coins, and how many of each aren't out yet. */
export function ToComeView() {
  const tr = useTr();
  const [order, setOrder] = useState<Order>("most");
  const { data: list, error } = useApi<SupplyList>("/api/market/supplies");
  const coins = list?.data ?? [];
  const many = coins.filter((c) => toCome(c) > MANY_TO_COME).length;
  const head = "px-3 py-3 text-right font-medium sm:px-5";
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Which coins have many more to come?")}
        subtitle={tr("The largest coins, and how many of each aren't out yet")}
      >
        <ShareLink path={COINS_TO_COME} title={tr("Which coins have many more to come?")} />
      </PageHeader>
      {error && !list && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!list && !error && <Skeleton className="h-[36rem]" />}
      {list && coins.length === 0 && (
        <Notice tone="info">
          {tr("The numbers aren't here yet. Try again in a few minutes.")}
        </Notice>
      )}
      {coins.length > 0 && (
        <>
          <div className={`${cardClass} p-5 sm:p-6`}>
            <p className="text-lg">
              {tr(
                "{0} of these {1} coins have more than a quarter still to come.",
                many,
                coins.length
              )}
            </p>
            <p className="mt-1 text-[0.9375rem] text-soft">
              {tr(
                "New coins are often sold by whoever gets them. If no more people want to buy, that pushes the price down."
              )}
            </p>
            <p className="mt-1 text-sm text-mute" suppressHydrationWarning>
              {tr("Prices from CoinGecko, {0}.", tr.ago(new Date(list!.fetchedAt)))}{" "}
              {tr("Stablecoins are left out, as they are made and destroyed all the time.")}
            </p>
          </div>
          <Select
            aria-label={tr("Order")}
            value={order}
            onChange={(e) => setOrder(e.target.value as Order)}
            className="w-full sm:w-80"
          >
            {Object.entries(ORDERS).map(([key, label]) => (
              <option key={key} value={key}>
                {tr(label)}
              </option>
            ))}
          </Select>
          <section className={`${cardClass} py-2`}>
            <table className="w-full text-[0.9375rem]">
              <caption className="sr-only">{tr("Which coins have many more to come?")}</caption>
              <thead>
                <tr className="text-sm text-mute">
                  <th scope="col" className="px-3 py-3 text-left font-medium sm:px-5">
                    {tr("Coin")}
                  </th>
                  <th scope="col" className={head}>
                    {tr("Still to come")}
                  </th>
                  <th scope="col" className={`${head} hidden sm:table-cell`}>
                    {tr("Worth at today's price")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {inOrder(coins, order).map((coin) => (
                  <Row key={coin.id} coin={coin} />
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Good to know")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "It matters how fast they come. Bitcoin's last coins take more than a hundred years, while others release most of theirs in a few."
            )}
          </li>
          <li>
            {tr(
              "Locked coins exist already, and are released bit by bit. Those not made yet are the most that could still come, and some never will: BNB, for one, destroys coins for good."
            )}
          </li>
          <li>
            {tr(
              "Coins to come often belong to the team and early investors, who paid far less than today's price."
            )}
          </li>
          <li>
            {tr(
              "Without a fixed limit, only coins that exist but can't be sold yet are counted. New ones can be added to those forever."
            )}
          </li>
          <li>{tr("Projects report these numbers themselves.")}</li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/market/records" className={linkClass}>
            {tr("How far from their record?")}
          </Link>
          <Link href="/market/halving" className={linkClass}>
            {tr("When is the next Bitcoin halving?")}
          </Link>
        </p>
      </section>
    </div>
  );
}
