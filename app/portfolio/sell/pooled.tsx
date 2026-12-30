"use client";

import Link from "next/link";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, Notice, Panel } from "@/components/ui";
import type { PooledSales } from "@/lib/client-api";
import { addUpPooled, PARTS } from "@/lib/what-if";

/** What someone in the UK can gain in a tax year before paying any tax, in pounds. */
const UK_FREE = 3_000;

type Item = PooledSales["coins"][number];

function CoinRow({
  item,
  part,
  currency,
  warnsOfLoss,
}: {
  item: Item;
  part: number;
  currency: string;
  /** Whether a loss may not count because of a purchase shortly before. */
  warnsOfLoss: boolean;
}) {
  const tr = useTr();
  const { coin, isRecent } = item;
  const { amount, received, gain, unknown } = item.outcomes[PARTS.indexOf(part)];
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {tr.amount(amount)} {coin.symbol || coin.name}
        </Link>
        {gain !== null && (
          <p className="text-sm text-mute">
            {tr("Cost {0}", tr.dollars(received - unknown - gain, currency))}
          </p>
        )}
        {unknown > 0 && (
          <p className="text-sm text-mute">
            {tr("Cost unknown for {0}", tr.dollars(unknown, currency))}
          </p>
        )}
        {warnsOfLoss && isRecent && gain !== null && gain < 0 && (
          <p className="text-sm text-mute">
            {tr("You bought some within the last 30 days, so this loss may not count right away.")}
          </p>
        )}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">{tr.dollars(received, currency)}</p>
        <p className="text-sm">
          {gain === null ? "—" : <Change percent={gain} text={tr.dollarGain(gain, currency)} />}
        </p>
      </div>
    </li>
  );
}

/** What a sale would do in the United Kingdom or Canada, where it doesn't matter how long coins were kept. */
export function PooledResult({
  sales,
  only,
  part,
  isUk,
}: {
  sales: PooledSales;
  /** The contract of the one coin to sell, or null for all. */
  only: string | null;
  part: number;
  isUk: boolean;
}) {
  const tr = useTr();
  const { currency, yearGain } = sales;
  const coins = sales.coins.filter((item) => !only || item.coin.contract === only);
  const { received, gain, unknown } = addUpPooled(
    coins.map((item) => item.outcomes[PARTS.indexOf(part)])
  );
  const year = yearGain + (gain ?? 0);
  const third = isUk
    ? {
        label: tr("Your gains this tax year"),
        value: year,
        note:
          year > UK_FREE
            ? tr(
                "With this sale. {0} is above the tax-free {1}.",
                tr.dollars(year - UK_FREE, currency),
                tr.dollars(UK_FREE, currency)
              )
            : tr("With this sale. Up to {0} is tax-free.", tr.dollars(UK_FREE, currency)),
      }
    : {
        label: tr("Half of it counts"),
        value: gain === null ? null : gain / 2,
        note:
          (gain ?? 0) < 0
            ? tr("Can be taken off half of your other gains.")
            : tr("Added to your income for the year."),
      };
  const cards = [
    {
      label: tr("Gain or loss"),
      value: gain,
      note: isUk
        ? tr("What you'd get, less what those coins cost by HMRC's rules.")
        : tr("What you'd get, less the average of what your coins cost."),
    },
    third,
  ];
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className={`${cardClass} p-5`}>
          <dt className="font-medium text-soft">{tr("You'd get about")}</dt>
          <dd>
            <span className="block text-2xl font-medium tabular-nums">
              {tr.dollars(received, currency)}
            </span>
            <span className="mt-1 block text-sm text-mute">{tr("At today's prices")}</span>
          </dd>
        </div>
        {cards.map(({ label, value, note }) => (
          <div key={label} className={`${cardClass} p-5`}>
            <dt className="font-medium text-soft">{label}</dt>
            <dd>
              <span className="block text-2xl font-medium tabular-nums">
                {value === null ? (
                  <span className="text-mute">{tr("None")}</span>
                ) : (
                  <Change percent={value} text={tr.dollarGain(value, currency)} />
                )}
              </span>
              <span className="mt-1 block text-sm text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {unknown > 0 && (
        <Notice tone="info">
          {tr(
            "{0} of this is for coins without a purchase written down, so nobody knows what you'd gain on them. Open the coin and add when you bought it.",
            tr.dollars(unknown, currency)
          )}
        </Notice>
      )}
      <Panel title={tr("By coin")}>
        <ul>
          {coins.map((item) => (
            <CoinRow
              key={item.coin.contract}
              item={item}
              part={part}
              currency={currency}
              // With nothing left of it, there is nothing that still has to be sold.
              warnsOfLoss={!isUk && part < 100}
            />
          ))}
        </ul>
      </Panel>
    </>
  );
}
