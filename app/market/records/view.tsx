"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import {
  backToRecord,
  belowRecord,
  middleBelow,
  type RecordCoin,
  type RecordList,
  RECORDS,
} from "@/lib/record-list";

const ORDERS = {
  largest: "The largest first",
  closest: "Closest to their record first",
  furthest: "Furthest from their record first",
};
type Order = keyof typeof ORDERS;

/** Less than this is as good as nothing. */
const AT_PERCENT = 0.05;
const CLOSE_PERCENT = 10;

function inOrder(coins: RecordCoin[], order: Order): RecordCoin[] {
  if (order === "largest") return coins;
  const way = order === "closest" ? -1 : 1;
  return [...coins].sort((a, b) => way * (belowRecord(a) - belowRecord(b)));
}

const size = (percent: number) => formatPercent(Math.abs(percent)).replace("+", "");

function Row({ coin }: { coin: RecordCoin }) {
  const tr = useTr();
  const below = belowRecord(coin);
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
            <span className="block text-sm text-mute">{coin.symbol}</span>
          </span>
        </span>
      </th>
      <td className={`${cell} hidden font-mono tabular-nums sm:table-cell`}>
        {tr.price(coin.price)}
      </td>
      <td className={cell}>
        <span className="block font-mono tabular-nums">{tr.price(coin.high)}</span>
        <span className="block text-sm text-mute">{tr.day(coin.highAt.slice(0, 10))}</span>
      </td>
      <td className={cell}>
        {below > -AT_PERCENT ? (
          <span className="font-medium text-gain">{tr("At its record")}</span>
        ) : (
          <>
            <span className="block font-mono tabular-nums">{size(below)}</span>
            <span className="block text-sm text-mute">
              {tr("Back there with {0}", formatPercent(backToRecord(coin)))}
            </span>
          </>
        )}
      </td>
    </tr>
  );
}

export function RecordsView() {
  const tr = useTr();
  const [order, setOrder] = useState<Order>("largest");
  const { data: list, error } = useApi<RecordList>("/api/market/records");
  const coins = list?.data ?? [];
  const close = coins.filter((c) => belowRecord(c) >= -CLOSE_PERCENT).length;
  const head = "px-3 py-3 text-right font-medium sm:px-5";
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("How far from their record?")}
        subtitle={tr("The largest coins, next to the most each ever cost")}
      >
        <ShareLink
          path={RECORDS}
          title={tr("How far are Bitcoin and other coins from their record?")}
        />
      </PageHeader>
      {error && !list && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!list && !error && <Skeleton className="h-[36rem]" />}
      {list && coins.length === 0 && (
        <Notice tone="info">
          {tr("The records aren't here yet. Try again in a few minutes.")}
        </Notice>
      )}
      {coins.length > 0 && (
        <>
          <div className={`${cardClass} p-5 sm:p-6`}>
            <p className="text-lg">
              {tr(
                "Half of these {0} coins are {1} or more below their record.",
                coins.length,
                size(middleBelow(coins))
              )}{" "}
              {tr("Within {0} of it: {1}.", `${CLOSE_PERCENT}%`, close)}
            </p>
            <p className="mt-1 text-sm text-mute" suppressHydrationWarning>
              {tr("Prices from CoinGecko, {0}.", tr.ago(new Date(list!.fetchedAt)))}{" "}
              {tr("Stablecoins are left out, as they are meant to stay where they are.")}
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
              <caption className="sr-only">{tr("How far from their record?")}</caption>
              <thead>
                <tr className="text-sm text-mute">
                  <th scope="col" className="px-3 py-3 text-left font-medium sm:px-5">
                    {tr("Coin")}
                  </th>
                  <th scope="col" className={`${head} hidden sm:table-cell`}>
                    {tr("Price")}
                  </th>
                  <th scope="col" className={head}>
                    {tr("Record")}
                  </th>
                  <th scope="col" className={head}>
                    {tr("Below it")}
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
              "Being far below its record doesn't make a coin cheap. Many coins never get back there."
            )}
          </li>
          <li>
            {tr(
              "The way back is longer than the way down: after losing half, a coin has to double."
            )}
          </li>
          <li>
            {tr(
              "Records from a coin's first days can mislead, as a few people may have paid far too much then."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/market/what-if" className={linkClass}>
            {tr("What if I had bought?")}
          </Link>
          <Link href="/market/as-large-as" className={linkClass}>
            {tr("What if it grew as large as Bitcoin?")}
          </Link>
        </p>
      </section>
    </div>
  );
}
