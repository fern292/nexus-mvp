"use client";

import Link from "next/link";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import {
  STABLECOINS,
  type StableCoin,
  type StableCoins,
  type Standing,
  standingOf,
} from "@/lib/stable-list";

const STANDINGS: Record<Standing, { label: string; color: string }> = {
  at: { label: "At $1", color: "text-gain" },
  near: { label: "Slightly off", color: "text-warn" },
  away: { label: "Away from $1", color: "text-loss" },
};

/** Always in dollars, as that is what they are measured against, and to a hundredth of a cent. */
const dollars = (price: number) => `$${price.toFixed(4)}`;

function Coins({ title, coins }: { title: string; coins: StableCoin[] }) {
  const tr = useTr();
  const cell = "px-3 py-3 text-right sm:px-5";
  const wide = `${cell} hidden sm:table-cell`;
  return (
    <section className={`${cardClass} py-2`}>
      <h2 className="px-3 pb-1 pt-4 text-lg font-medium sm:px-5">{title}</h2>
      <table aria-label={title} className="w-full text-[0.9375rem]">
        <thead>
          <tr className="text-sm text-mute">
            <th scope="col" className="px-3 py-3 text-left font-medium sm:px-5">
              {tr("Coin")}
            </th>
            <th scope="col" className={`${cell} font-medium`}>
              {tr("Price")}
            </th>
            <th scope="col" className={`${cell} font-medium`}>
              {tr("Lowest in 7 days")}
            </th>
            <th scope="col" className={`${wide} font-medium`}>
              {tr("Market cap")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-t border-line">
          {coins.map((coin) => {
            const { label, color } = STANDINGS[standingOf(coin.price)];
            return (
              <tr key={coin.id}>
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
                <td className={cell}>
                  <span className="block font-mono tabular-nums">{dollars(coin.price)}</span>
                  <span className={`block text-sm ${color}`}>{tr(label)}</span>
                </td>
                <td className={`${cell} font-mono tabular-nums`}>
                  {coin.lowest === null ? "—" : dollars(coin.lowest)}
                </td>
                <td className={`${wide} font-mono tabular-nums`}>{tr.usdShort(coin.marketCap)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export function StablecoinsView() {
  const tr = useTr();
  const { data: list, error } = useApi<StableCoins>("/api/market/stablecoins");
  const coins = list?.data ?? [];
  const off = coins.filter((c) => standingOf(c.price) !== "at");
  // The one that is furthest away matters most.
  off.sort((a, b) => Math.abs(b.price - 1) - Math.abs(a.price - 1));
  const at = coins.length - off.length;
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Stablecoin check")}
        subtitle={tr("Are the coins that should be worth a dollar worth a dollar?")}
      >
        <ShareLink
          path={STABLECOINS}
          title={tr("Stablecoin check: which ones are at $1 right now?")}
        />
      </PageHeader>
      {error && !list && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!list && !error && <Skeleton className="h-[36rem]" />}
      {list && (
        <>
          <div className={`${cardClass} p-5 sm:p-6`}>
            <p className="text-lg">
              {off.length === 0
                ? tr("All {0} are at $1 right now.", coins.length)
                : tr("{0} of {1} are at $1 right now.", at, coins.length)}
            </p>
            <p className="mt-1 text-sm text-mute" suppressHydrationWarning>
              {tr("Prices from CoinGecko, {0}.", tr.ago(new Date(list.fetchedAt)))}{" "}
              {tr("Up to half a cent more or less counts as $1, as trading alone does that.")}
            </p>
          </div>
          {off.length > 0 && <Coins title={tr("Not at $1")} coins={off} />}
          {at > 0 && (
            <Coins
              title={tr("At $1, the largest first")}
              coins={coins.filter((c) => standingOf(c.price) === "at")}
            />
          )}
        </>
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Good to know")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "Being at $1 today doesn't make a stablecoin safe. What counts is what stands behind it, and whether you can always change it back."
            )}
          </li>
          <li>
            {tr(
              "Small ones drift more easily, because few people trade them. Some that fell far never came back."
            )}
          </li>
          <li>
            {tr(
              "This shows the dollar stablecoins among the 1,000 largest coins. Those for euros or other currencies aren't here."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/guides/what-is-a-stablecoin" className={linkClass}>
            {tr("What is a stablecoin?")}
          </Link>
          <Link href="/alerts" className={linkClass}>
            {tr("Get an alert when one of yours slips below $1")}
          </Link>
        </p>
      </section>
    </div>
  );
}
