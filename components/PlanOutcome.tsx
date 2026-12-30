"use client";

import { PlanChart } from "@/components/charts";
import { useTr } from "@/components/Language";
import { cardClass, Change } from "@/components/ui";
import type { PlanResult } from "@/lib/buying-plan";
import type { Currency } from "@/lib/currency";
import { formatGain, formatPercent, formatUsd } from "@/lib/format";

/** What buying a coin again and again came to, with all of it shown in one currency. */
export function PlanOutcome({
  result,
  name,
  currency,
}: {
  result: PlanResult;
  name: string;
  currency: Currency;
}) {
  const tr = useTr();
  const { since, times, paid, worth, once, points } = result;
  const say = (amount: number) => formatUsd(amount, currency);
  const facts = [
    [tr("You would have paid"), say(paid), tr("{0} times", times)],
    [tr("Worth now"), say(worth), formatPercent((worth / paid - 1) * 100)],
    [tr("All at once on the first day"), say(once), formatPercent((once / paid - 1) * 100)],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="break-words text-2xl font-semibold">
          <Change percent={worth - paid} text={formatGain(worth - paid, currency)} />
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr("from buying {0} regularly since {1}", name, tr.day(since))}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map(([label, value, note]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">
              {value}
              <span className="block text-sm font-normal text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {points.length > 2 && <PlanChart currency={currency} points={points} />}
      <p className="text-sm text-mute">
        {tr(
          "This is what happened in the past, without fees and taxes. It says nothing about what comes next."
        )}
      </p>
    </section>
  );
}
