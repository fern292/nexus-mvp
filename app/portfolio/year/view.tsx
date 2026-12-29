"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  Change,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi, type Trade, type Wallet } from "@/lib/client-api";
import type { Fees } from "@/lib/fees";
import { type CoinSum, reviewYear, type YearReview, yearsOf } from "@/lib/year-review";

const NAMED_COINS = 8;

function Figure({
  label,
  children,
  note,
}: {
  label: string;
  children: React.ReactNode;
  note: React.ReactNode;
}) {
  return (
    <div className={`${cardClass} p-4 sm:p-5`}>
      <dt className="font-medium text-soft">{label}</dt>
      <dd className="mt-1 text-xl font-medium tabular-nums sm:text-2xl">{children}</dd>
      <dd className="text-sm text-mute">{note}</dd>
    </div>
  );
}

/** Reading fees goes through everything a wallet did, so it only happens when someone asks. */
function FeesOf({ year }: { year: number }) {
  const tr = useTr();
  const { data } = useApi<{ data: Wallet[] }>("/api/wallets");
  const [isAsked, setAsked] = useState(false);
  const wallets = data?.data.filter((w) => w.hasFees) ?? [];
  const answers = useQueries({
    queries: wallets.map((wallet) => ({
      // The same as on the page with all fees, so that they are read once.
      queryKey: [`/api/wallets/${wallet.id}/fees`],
      queryFn: () => api<{ data: Fees }>(`/api/wallets/${wallet.id}/fees`),
      staleTime: 10 * 60_000,
      enabled: isAsked,
    })),
  });
  if (wallets.length === 0) return null;
  const found = answers.flatMap((a) => a.data?.data ?? []);
  const fees = found.flatMap((f) => f.fees).filter((f) => f.month.startsWith(`${year}-`));
  const failed = answers.find((a) => a.error)?.error;
  const isPart =
    found.some((f) => f.unread.length > 0 || (f.since !== null && f.since > `${year}-01-01`)) ||
    (failed && found.length > 0);
  const count = fees.reduce((sum, f) => sum + f.count, 0);
  return (
    <Panel title={tr("Network fees")}>
      {!isAsked ? (
        <div className="space-y-3 text-[0.9375rem]">
          <p className="text-soft">
            {tr(
              "Folioheron goes through everything your wallets did for this, which can take a minute."
            )}
          </p>
          <button onClick={() => setAsked(true)} className={secondaryButton}>
            {tr("Add up my fees")}
          </button>
        </div>
      ) : answers.some((a) => a.isLoading) ? (
        <p role="status" className="text-[0.9375rem] text-soft">
          {tr("Looking through everything your wallets did. This can take up to a minute.")}
        </p>
      ) : found.length === 0 ? (
        <Notice tone="error">{tr.any(errorMessage(failed))}</Notice>
      ) : (
        <div className="space-y-2 text-[0.9375rem]">
          <p className="text-xl font-medium tabular-nums">
            {tr.usd(fees.reduce((sum, f) => sum + f.usd, 0))}
          </p>
          <p className="text-mute">
            {count === 1
              ? tr("For one transaction")
              : tr("For {0} transactions", count.toLocaleString("en-US"))}
          </p>
          {isPart && (
            <p className="text-mute">{tr("Some couldn't be read, so it was more than this.")}</p>
          )}
          <Link href="/portfolio/fees" className={linkClass}>
            {tr("See all fees")}
          </Link>
        </div>
      )}
    </Panel>
  );
}

function Highlight({ label, found, isGain }: { label: string; found: CoinSum; isGain?: boolean }) {
  const tr = useTr();
  const { coin, usd } = found;
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-mute">{label}</p>
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block truncate rounded font-semibold hover:underline"
        >
          {coin.name}
        </Link>
      </div>
      <p className="shrink-0 font-medium tabular-nums">
        {isGain ? <Change percent={usd} text={tr.gain(usd)} /> : tr.usd(usd)}
      </p>
    </li>
  );
}

function Months({ review }: { review: YearReview }) {
  const tr = useTr();
  const name = (month: string) =>
    new Date(`${month}-15T12:00:00Z`).toLocaleDateString(tr.locale, { month: "long" });
  const hasRewards = review.rewards > 0;
  const amount = (usd: number) => (usd > 0 ? tr.usd(usd) : "—");
  const head = "pb-2 pl-3 text-right font-normal";
  const cell = "py-2.5 pl-3 text-right";
  return (
    <Panel title={tr("By month")}>
      <table className="w-full text-[0.9375rem] tabular-nums">
        <thead className="text-left text-sm text-mute">
          <tr>
            <th className="pb-2 font-normal">{tr("Month")}</th>
            <th className={head}>{tr("Bought")}</th>
            <th className={head}>{tr("Sold")}</th>
            {hasRewards && <th className={`${head} hidden sm:table-cell`}>{tr("Rewards")}</th>}
          </tr>
        </thead>
        <tbody>
          {review.months.map(({ month, paidUsd, receivedUsd, rewardsUsd }) => (
            <tr key={month} className="border-t border-line">
              <th scope="row" className="py-2.5 text-left font-medium first-letter:uppercase">
                {name(month)}
              </th>
              <td className={cell}>{amount(paidUsd)}</td>
              <td className={cell}>{amount(receivedUsd)}</td>
              {hasRewards && (
                <td className={`${cell} hidden sm:table-cell`}>{amount(rewardsUsd)}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

function Review({ review }: { review: YearReview }) {
  const tr = useTr();
  const { year, purchases, sales, rewards, gainUsd, unknown, mostBought, best, worst } = review;
  const times = (count: number, one: string, more: string) =>
    count === 1 ? tr(one) : tr(more, count.toLocaleString("en-US"));
  const others = review.newCoins.length - NAMED_COINS;
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Figure label={tr("Bought")} note={times(purchases, "In one purchase", "In {0} purchases")}>
          {tr.usd(review.paidUsd)}
        </Figure>
        <Figure label={tr("Sold")} note={times(sales, "In one sale", "In {0} sales")}>
          {tr.usd(review.receivedUsd)}
        </Figure>
        <Figure
          label={tr("Made by selling")}
          note={
            unknown > 0
              ? times(
                  unknown,
                  "Without one sale of unknown cost",
                  "Without {0} sales of unknown cost"
                )
              : tr("Above or below what those coins cost")
          }
        >
          {gainUsd === null ? "—" : <Change percent={gainUsd} text={tr.gain(gainUsd)} />}
        </Figure>
        <Figure label={tr("Rewards")} note={times(rewards, "Came in once", "Came in {0} times")}>
          {tr.usd(review.rewardsUsd)}
        </Figure>
      </dl>
      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-2">
        <Months review={review} />
        <div className="space-y-4 sm:space-y-5">
          {(mostBought || best || worst) && (
            <Panel title={tr("What stood out")}>
              <ul>
                {mostBought && <Highlight label={tr("You spent the most on")} found={mostBought} />}
                {best && <Highlight label={tr("Selling this made the most")} found={best} isGain />}
                {worst && (
                  <Highlight label={tr("Selling this lost the most")} found={worst} isGain />
                )}
              </ul>
            </Panel>
          )}
          {review.newCoins.length > 0 && (
            <Panel title={tr("New to you")}>
              <p className="text-[0.9375rem] text-soft">
                {tr(
                  others > 0
                    ? "You first got {0} and {1} more in {2}."
                    : "You first got {0} in {1}.",
                  ...(others > 0
                    ? [
                        review.newCoins
                          .slice(0, NAMED_COINS)
                          .map((c) => c.name)
                          .join(", "),
                        others,
                      ]
                    : [tr.list(review.newCoins.map((c) => c.name))]),
                  year
                )}
              </p>
            </Panel>
          )}
          <FeesOf key={year} year={year} />
        </div>
      </div>
    </>
  );
}

/** What someone bought, sold, earned and paid in fees in one year. */
export function YearView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Trade[] }>("/api/purchases");
  const [picked, setPicked] = useState<number | null>(null);
  const trades = data?.data;
  const years = trades ? yearsOf(trades) : [];
  const year = picked !== null && years.includes(picked) ? picked : years[0];
  return (
    <div className="space-y-4 sm:space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Year in review")}
        subtitle={tr("What you bought, sold, earned and paid in fees")}
      />
      {years.length > 1 && (
        <div role="group" aria-label={tr("Year")} className="flex flex-wrap gap-2">
          {years.map((y) => (
            <button
              key={y}
              onClick={() => setPicked(y)}
              aria-pressed={y === year}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {y}
            </button>
          ))}
        </div>
      )}
      {error && !trades ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !trades ? (
        <Skeleton className="h-96" />
      ) : trades.length === 0 ? (
        <Panel title={tr("Nothing to show yet")}>
          <p className="text-soft">
            {tr.rich(
              "This page adds up what you wrote down. Import a file or add a purchase under <0>Purchases and sales</0>.",
              (s) => (
                <Link href="/portfolio/history" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </Panel>
      ) : (
        <>
          <Review review={reviewYear(trades, year)} />
          <p className="max-w-prose text-sm text-mute">
            {tr.rich(
              "It counts what you wrote down or imported. A swap is a sale and a purchase. What a sale made goes by the average cost of the coin, so the <0>tax report</0> can say something else.",
              (s) => (
                <Link href="/portfolio/taxes" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </>
      )}
    </div>
  );
}
