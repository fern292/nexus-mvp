"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MethodChoice } from "@/components/MethodChoice";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  Skeleton,
} from "@/components/ui";
import { type TaxReport, useApi } from "@/lib/client-api";
import { FIXING } from "@/lib/gaps";
import { taxGuideOf } from "@/lib/guides/tax-guides";
import {
  GERMAN_REWARDS,
  parseRate,
  type PartKind,
  type Rates,
  UK_FREE,
  USUAL_RATES,
  workOutSetAside,
} from "@/lib/set-aside";
import { METHOD_CURRENCY, nameTaxYear, type TaxMethod, taxYearOf } from "@/lib/tax-report";
import { readNumber } from "@/lib/typed-number";
import { useOwnRates } from "@/lib/use-own-rates";
import { useTaxMethod } from "@/lib/use-tax-method";

const PARTS: Record<PartKind, string> = {
  gains: "Gains that are taxed",
  short: "Gains on coins kept for a year or less",
  long: "Gains on coins kept for more than a year",
  half: "Half of your gains",
  rewards: "Rewards and staking",
};

/** What someone should know about the estimate for their country. */
const NOTES: Record<TaxMethod, string> = {
  first:
    "Most people pay 15% on coins they kept for more than a year. It is 0% with a low income and 20% with a very high one. Your state may want its own part, so add that to both rates.",
  average: "In Canada half of a gain is added to your income. The rate differs by province.",
  uk: "Gains are taxed at 18%, or at 24% above the basic rate band. The first {0} of all your gains in a year is already left out here.",
  germany:
    "Below the yearly limit for private sales nothing is taxed, and rewards are free below {0}. Both are left out here. Your other income of the same kind counts toward them too.",
  australia:
    "The discount for coins you kept for 12 months or more is already taken off. Your rate depends on your income, and 2% for Medicare usually comes on top.",
  spain:
    "Spain taxes savings income in steps, from 19% to 30%, which are worked out here. Interest and dividends you get go up the same steps, so with those it can be more.",
  france:
    "The flat tax on gains is 31.4%. Rewards are usually taxed like your other income, with social charges on top.",
  portugal: "Portugal taxes gains on coins you kept for less than 365 days at 28%.",
  brazil:
    "Brazil wants the tax by the last working day of the month after the sale, so don't wait for the end of the year. Above R$5 million of gains in a month the rate goes up.",
};

function RateField({
  label,
  rate,
  onChange,
}: {
  label: string;
  rate: number;
  onChange: (rate: number) => void;
}) {
  const tr = useTr();
  const id = useId();
  const [text, setText] = useState(String(rate));
  const isWrong = parseRate(readNumber(text)) === null;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-soft">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const typed = parseRate(readNumber(e.target.value));
            if (typed !== null) onChange(typed);
          }}
          aria-invalid={isWrong}
          aria-describedby={isWrong ? `${id}-wrong` : undefined}
          className={`${inputClass} max-w-32`}
        />
        <span aria-hidden>%</span>
      </div>
      {isWrong && (
        <p id={`${id}-wrong`} className="mt-1 text-sm text-loss">
          {tr("Type a number from 0 to 100.")}
        </p>
      )}
    </div>
  );
}

function YearCard({
  year,
  isNow,
  method,
  currency,
  rates,
}: {
  year: number;
  /** The one that is still going on. */
  isNow: boolean;
  method: TaxMethod;
  currency: string;
  rates: Rates;
}) {
  const tr = useTr();
  const { data, error } = useApi<{ data: TaxReport }>(
    `/api/tax-report?${new URLSearchParams({ method, currency, year: String(year) })}`
  );
  const name = nameTaxYear(year, method);
  const title = isNow ? tr("{0} so far", name) : tr("Last tax year, {0}", name);
  if (error && !data) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  if (!data) return <Skeleton className="h-56" />;
  const report = data.data;
  // A year without sales gets the latest one that has them.
  const { parts, tax, unknown } = workOutSetAside(
    method,
    report.year === year ? report : { year, lots: [], rewards: [] },
    rates
  );
  const money = (amount: number) => tr.dollars(amount, report.currency);
  return (
    <section aria-label={title} className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="font-medium text-soft">{title}</h2>
      <p className="text-3xl font-medium tabular-nums">{money(tax)}</p>
      {parts.length === 0 ? (
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr("Nothing you wrote down for this year is taxed.")}
        </p>
      ) : (
        <ul className="mt-3 text-[0.9375rem]">
          {parts.map((part) => (
            <li
              key={part.kind}
              className="flex items-baseline justify-between gap-4 border-t border-line py-2.5"
            >
              <span>
                {tr(PARTS[part.kind])}
                <span className="block text-sm tabular-nums text-mute">
                  {tr(
                    "{0} at {1}",
                    money(part.taxed),
                    `${part.rate.toLocaleString(tr.locale, { maximumFractionDigits: 1 })}%`
                  )}
                </span>
              </span>
              <span className="font-medium tabular-nums">{money(part.tax)}</span>
            </li>
          ))}
        </ul>
      )}
      {unknown > 0 && (
        <p className="mt-2 text-[0.9375rem] text-warn">
          {tr.rich(
            "Some sales have no purchase written down, so they aren't in this. <0>Put that right</0>",
            (s) => (
              <Link href={FIXING} className={linkClass}>
                {s}
              </Link>
            )
          )}
        </p>
      )}
    </section>
  );
}

/** What the sales of this year and the last may cost in taxes, so that the money is there. */
export function SetAsideView() {
  const tr = useTr();
  const [method, setMethod] = useTaxMethod();
  const [own, setOwn] = useOwnRates();
  const usual = USUAL_RATES[method];
  const rates = { ...usual, ...own[method] };
  const change = (name: keyof Rates) => (rate: number) =>
    setOwn({ ...own, [method]: { ...own[method], [name]: rate } });
  // Canada's way of counting is used elsewhere too, so that goes by the currency someone chose.
  const currency = method === "average" ? tr.currency.code : METHOD_CURRENCY[method];
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  const year = taxYearOf(today, method);
  const card = { method, currency, rates };
  return (
    <div className="space-y-6">
      <Link href="/portfolio/taxes" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Tax report")}
      </Link>
      <PageHeader
        title={tr("Money to set aside for taxes")}
        subtitle={tr("What your sales and rewards may cost you, so that the money is there.")}
      >
        <Link href={`/guides/${taxGuideOf(method)}`} className={linkClass}>
          {tr("How do these taxes work?")}
        </Link>
      </PageHeader>
      <div>
        <MethodChoice method={method} onChoose={setMethod} />
        <p className="mt-2 text-sm text-mute">
          {tr(
            "The United States counts the coins you bought first, and Canada the average cost. The other countries here have rules of their own."
          )}
        </p>
      </div>
      <Panel title={tr("Your tax rate")}>
        <div className="space-y-4">
          {(usual.income !== undefined || usual.gains !== undefined) && (
            <>
              <div key={method} className="flex flex-wrap gap-x-8 gap-y-4">
                {rates.income !== undefined && (
                  <RateField
                    label={tr("On your income")}
                    rate={rates.income}
                    onChange={change("income")}
                  />
                )}
                {rates.gains !== undefined && (
                  <RateField
                    label={
                      method === "first"
                        ? tr("On coins kept for more than a year")
                        : tr("On your gains")
                    }
                    rate={rates.gains}
                    onChange={change("gains")}
                  />
                )}
              </div>
              <p className="max-w-prose text-[0.9375rem] text-mute">
                {tr(
                  "These are only a start. Type your own: the rate on the last part of your income, which is on your last tax return. It stays in this browser."
                )}
              </p>
            </>
          )}
          <p className="max-w-prose text-[0.9375rem] text-mute">
            {tr(NOTES[method], tr.dollars(method === "uk" ? UK_FREE : GERMAN_REWARDS, currency))}
          </p>
        </div>
      </Panel>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <YearCard key={`${method} ${year}`} year={year} isNow {...card} />
        <YearCard key={`${method} ${year - 1}`} year={year - 1} isNow={false} {...card} />
      </div>
      <Panel title={tr("Before you use this")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "This is an estimate. Folioheron only knows the sales and rewards you wrote down, not the rest of your income, your deductions or what you paid already."
            )}
          </li>
          <li>
            {tr(
              "A good habit: after each sale, move this much to a savings account in your own currency. Coins can fall before the tax is due, and the tax doesn't fall with them."
            )}
          </li>
          <li>{tr("This is a record to help you, not tax advice.")}</li>
        </ul>
      </Panel>
    </div>
  );
}
