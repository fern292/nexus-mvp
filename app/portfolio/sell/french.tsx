"use client";

import Link from "next/link";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, Notice, Panel } from "@/components/ui";
import type { FrenchSales } from "@/lib/client-api";
import { addToYear, FRENCH_LIMIT, sellFrench } from "@/lib/france";

/** What a sale would do in France, where all coins are one portfolio. */
export function FrenchResult({
  sales,
  only,
  part,
}: {
  sales: FrenchSales;
  /** The contract of the one coin to sell, or null for all. */
  only: string | null;
  part: number;
}) {
  const tr = useTr();
  const { currency, soFar } = sales;
  const coins = sales.coins.filter((item) => !only || item.coin.contract === only);
  const worthOf = (all: typeof coins) => all.reduce((sum, c) => sum + c.held * c.price, 0);
  const received = (worthOf(coins) * part) / 100;
  const { rate, gain } = sellFrench(sales, received);
  const unknown = sales.coins.reduce((sum, c) => sum + c.unknown * c.price, 0);
  const year = addToYear(soFar, received, gain);
  const limit = tr.dollars(FRENCH_LIMIT, currency);
  const cards = [
    {
      label: tr("You'd get about"),
      text: tr.dollars(received, currency),
      note: tr("At today's prices"),
    },
    {
      label: tr("Gain or loss"),
      text: <Change percent={gain} text={tr.dollarGain(gain, currency)} />,
      note: tr("What you'd get, less its part of what all your coins cost."),
    },
    {
      label: tr("Taxed this year"),
      text: tr.dollars(year.taxed, currency),
      note:
        year.received <= FRENCH_LIMIT
          ? tr("With sales of {0} or less in a year, nothing is taxed.", limit)
          : tr("With all sales of this year, after losses."),
    },
  ];
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, text, note }) => (
          <div key={label} className={`${cardClass} p-5`}>
            <dt className="font-medium text-soft">{label}</dt>
            <dd>
              <span className="block text-2xl font-medium tabular-nums">{text}</span>
              <span className="mt-1 block text-sm text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {unknown > 0.01 && (
        <Notice tone="info">
          {tr(
            "You have {0} of coins without a purchase written down. What they cost is missing, so the gain here is too high. Open the coin and add when you bought it.",
            tr.dollars(unknown, currency)
          )}
        </Notice>
      )}
      <Panel title={tr("By coin")}>
        <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
          {tr("France counts the same part of every sale as a gain, whichever coin you sell.")}
        </p>
        <ul>
          {coins.map(({ coin, held, price }) => {
            const own = (held * price * part) / 100;
            return (
              <li
                key={coin.contract}
                className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
              >
                <TokenMark contract={coin.contract} />
                <Link
                  href={`/portfolio/${encodeURIComponent(coin.contract)}`}
                  className="min-w-0 flex-1 rounded font-semibold hover:underline"
                >
                  {tr.amount((held * part) / 100)} {coin.symbol || coin.name}
                </Link>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="font-medium">{tr.dollars(own, currency)}</p>
                  <p className="text-sm">
                    <Change percent={rate} text={tr.dollarGain(own * rate, currency)} />
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}
