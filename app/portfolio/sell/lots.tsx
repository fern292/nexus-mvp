"use client";

import { useTr } from "@/components/Language";
import { cardClass, Change, Notice, Panel } from "@/components/ui";
import type { LotSales } from "@/lib/client-api";
import {
  addSplits,
  countAustralia,
  countGermany,
  countIberia,
  type GainSplit,
  splitByAge,
} from "@/lib/lot-rules";
import { type LotMethod, taxYearOf } from "@/lib/tax-report";
import { addUpOutcomes, sellPart } from "@/lib/what-if";
import { CoinRow } from "./row";

/** What a year with this sale in it would add to someone's income. */
function useYear(split: GainSplit, year: number, method: LotMethod, currency: string) {
  const tr = useTr();
  if (method === "australia") {
    const { taxed, later } = countAustralia(split);
    return {
      label: tr("Added to your income"),
      value: taxed,
      note:
        later > 0
          ? tr(
              "With all sales of this tax year. {0} of losses is left.",
              tr.dollars(later, currency)
            )
          : tr("With all sales of this tax year, after losses and the discount."),
    };
  }
  if (method !== "germany") {
    const { taxed, later } = countIberia(split);
    return {
      label: tr("Taxed this year"),
      value: taxed,
      note:
        later > 0
          ? tr("With all sales of this year. {0} of losses is left.", tr.dollars(later, currency))
          : tr("With all sales of this year, after losses."),
    };
  }
  const { net, limit, taxed } = countGermany(split, year);
  return {
    label: tr("Taxed this year"),
    value: taxed,
    note:
      taxed > 0
        ? tr(
            "With all sales of this year. From {0} on, all of it counts.",
            tr.dollars(limit, currency)
          )
        : tr(
            "All sales of this year make {0}. Under {1} nothing is taxed.",
            tr.dollarGain(net, currency),
            tr.dollars(limit, currency)
          ),
  };
}

/** What a sale would do in countries where the coins bought first go first. */
export function LotResult({
  sales,
  only,
  part,
  method,
}: {
  sales: LotSales;
  /** The contract of the one coin to sell, or null for all. */
  only: string | null;
  part: number;
  method: LotMethod;
}) {
  const tr = useTr();
  const { currency, soFar } = sales;
  const today = new Date().toISOString().slice(0, 10);
  const coins = sales.coins.filter((item) => !only || item.coin.contract === only);
  const outcomes = coins.map((item) => sellPart(item, part / 100, today));
  const { receivedUsd, shortUsd, longUsd, unknownUsd } = addUpOutcomes(outcomes);
  const split = addSplits(soFar, splitByAge(outcomes.flatMap((o) => o.parts)));
  const year = useYear(split, taxYearOf(today, method), method, currency);
  const cards =
    method === "spain"
      ? [
          {
            label: tr("Gain or loss"),
            value: shortUsd,
            note: tr("What you'd get, less what those coins cost."),
          },
          year,
        ]
      : method === "portugal"
        ? [
            {
              label: tr("Kept for less than 365 days"),
              value: shortUsd,
              note: tr("Counts for taxes."),
            },
            { label: tr("Tax-free"), value: longUsd, note: tr("Kept for 365 days or more.") },
            year,
          ]
        : method === "germany"
          ? [
              {
                label: tr("Kept for a year or less"),
                value: shortUsd,
                note: tr("Counts for taxes."),
              },
              { label: tr("Tax-free"), value: longUsd, note: tr("Kept for more than a year.") },
              year,
            ]
          : [
              {
                label: tr("Kept for less than 12 months"),
                value: shortUsd,
                note: tr("All of a gain counts."),
              },
              {
                label: tr("Kept for 12 months or more"),
                value: longUsd,
                note: tr("Half of a gain counts, once losses are off."),
              },
              year,
            ];
  return (
    <>
      <dl
        className={`grid gap-4 ${cards.length > 2 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}
      >
        <div className={`${cardClass} p-5`}>
          <dt className="font-medium text-soft">{tr("You'd get about")}</dt>
          <dd>
            <span className="block text-2xl font-medium tabular-nums">
              {tr.dollars(receivedUsd, currency)}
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
                ) : label === year.label ? (
                  // What is taxed isn't good or bad news, so it has no color.
                  tr.dollars(value, currency)
                ) : (
                  <Change percent={value} text={tr.dollarGain(value, currency)} />
                )}
              </span>
              <span className="mt-1 block text-sm text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {unknownUsd > 0 && (
        <Notice tone="info">
          {tr(
            "{0} of this is for coins without a purchase written down, so nobody knows what you'd gain on them. Open the coin and add when you bought it.",
            tr.dollars(unknownUsd, currency)
          )}
        </Notice>
      )}
      <Panel title={tr("By coin")}>
        <ul>
          {coins.map(({ coin }, i) => (
            <CoinRow
              key={coin.contract}
              coin={coin}
              outcome={outcomes[i]}
              currency={currency}
              method={method}
            />
          ))}
        </ul>
      </Panel>
    </>
  );
}
