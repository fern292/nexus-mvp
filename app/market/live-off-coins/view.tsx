"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, MoneyFields, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel, secondaryButton } from "@/components/ui";
import { type Summary, useApi } from "@/lib/client-api";
import type { Currency } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import type { Tr } from "@/lib/language";
import {
  GROWTHS,
  isInflation,
  LIVE_OFF,
  type LiveOff,
  LONG_YEARS,
  monthsPaid,
  MOST_YEARS,
  mostMonthly,
  otherCourses,
} from "@/lib/live-off";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

const COURSES: Record<string, string> = {
  halved: "Prices halve right at the start",
  flat: "The price stays where it is",
  falling: "The price falls 10% every year",
};

/** How long that is, in years once there are two. */
function sayLength(months: number | null, tr: Tr) {
  if (months === null) return tr("More than {0} years", MOST_YEARS);
  if (months >= 24) return tr("About {0} years", Math.floor(months / 12));
  if (months === 1) return tr("One month");
  return months === 0 ? tr("Less than a month") : tr("{0} months", months);
}

type Texts = Record<keyof LiveOff, string>;
const readPercent = (text: string) => readNumber(text.replace("%", ""));

function readTexts(texts: Texts): LiveOff | null {
  const plan = {
    worth: readNumber(texts.worth),
    monthly: readNumber(texts.monthly),
    growth: Number(texts.growth),
    inflation: readPercent(texts.inflation),
  };
  return isAmount(plan.worth) && isAmount(plan.monthly) && isInflation(plan.inflation)
    ? plan
    : null;
}

function Answer({ plan, currency }: { plan: LiveOff; currency: Currency }) {
  const tr = useTr();
  const id = useId();
  const months = monthsPaid(plan);
  const most = mostMonthly(plan);
  return (
    <>
      <section aria-label={tr("The answer")} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
        <p className="text-[0.9375rem] text-mute">{tr("Your coins would last")}</p>
        <h2 className="text-3xl font-semibold">{sayLength(months, tr)}</h2>
        <p className="text-soft">
          {tr(
            "To make them last {0} years, take at most {1} a month at first.",
            LONG_YEARS,
            formatUsd(most, currency)
          )}
        </p>
      </section>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 id={id} className="text-lg font-medium">
          {tr("If it goes differently")}
        </h2>
        <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem]">
          <thead>
            <tr className="text-left text-mute">
              <th className="py-2 font-normal">{tr("What happens")}</th>
              <th className="py-2 text-right font-normal">{tr("Your coins last")}</th>
            </tr>
          </thead>
          <tbody>
            {otherCourses(plan).map((course) => (
              <tr key={course.id} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  {tr(COURSES[course.id])}
                </th>
                <td className="py-2.5 text-right">{sayLength(monthsPaid(course.plan), tr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

/** Fills in what someone's own coins are worth. */
function OwnTotal({ onUse }: { onUse: (totalUsd: number) => void }) {
  const tr = useTr();
  const { data } = useApi<Summary>("/api/dashboard/summary");
  // What is covered on every page isn't written in a field either.
  if (!data || data.totalUsd <= 0 || tr.isHidden) return null;
  return (
    <button onClick={() => onUse(data.totalUsd)} className={secondaryButton}>
      {tr("Use the total of my portfolio")}
    </button>
  );
}

/** How long coins last when some are sold every month. Nothing that is typed leaves the browser. */
export function LiveOffView({
  start,
}: {
  start: { code: string; worth: number; monthly: number };
}) {
  const tr = useTr();
  const id = useId();
  const { data: session } = useSession();
  const [code, setCode] = useState(start.code);
  const [texts, setTexts] = useState<Texts>({
    worth: plainNumber(start.worth),
    monthly: plainNumber(start.monthly),
    growth: "5",
    inflation: "3",
  });
  const plan = readTexts(texts);
  const type = (name: keyof Texts) => (text: string) => setTexts({ ...texts, [name]: text });
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Could I live off my coins?")}
        subtitle={tr("How long they would last if you sold a little every month")}
      >
        <ShareLink path={LIVE_OFF} title={tr("Could I live off my coins?")} />
      </PageHeader>
      <section aria-label={tr("Your plan")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MoneyFields
            label={tr("Your coins are worth")}
            code={code}
            text={texts.worth}
            onType={type("worth")}
            onAsk={(change) => change.code && setCode(change.code)}
          />
          <NumberField
            label={tr("You need each month")}
            text={texts.monthly}
            isRight={isAmount(readNumber(texts.monthly))}
            onType={type("monthly")}
          />
          <div>
            <label htmlFor={id} className={askLabel}>
              {tr("The price of your coins")}
            </label>
            <Select
              id={id}
              className="w-full"
              value={texts.growth}
              onChange={(e) => type("growth")(e.target.value)}
            >
              {GROWTHS.map((percent) => (
                <option key={percent} value={percent}>
                  {percent > 0
                    ? tr("rises {0}% a year", percent)
                    : percent < 0
                      ? tr("falls {0}% a year", -percent)
                      : tr("stays the same")}
                </option>
              ))}
            </Select>
          </div>
          <NumberField
            label={tr("Life gets more expensive each year, in %")}
            text={texts.inflation}
            isRight={isInflation(readPercent(texts.inflation))}
            onType={type("inflation")}
          />
        </div>
        {session && (
          <OwnTotal
            onUse={(totalUsd) => {
              setCode(tr.currency.code);
              setTexts({
                ...texts,
                worth: plainNumber(Math.round(totalUsd * tr.currency.perUsd)),
              });
            }}
          />
        )}
      </section>
      {plan ? (
        <Answer plan={plan} currency={{ code, perUsd: 1 }} />
      ) : (
        <Notice tone="warning">{tr("Type a number in every field.")}</Notice>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Nobody knows how prices will move. This is arithmetic and no promise, and crypto has lost more than half of its value several times."
            )}
          </li>
          <li>
            {tr(
              "A crash in the first years does the most harm, as you have to sell more coins for the same money. Many people keep a year or two of expenses outside of crypto for that."
            )}
          </li>
          <li>
            {tr(
              "Selling can mean paying tax, and exchanges keep a fee. Add both to what you need each month."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
