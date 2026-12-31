"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { MoneyFields, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { OwnTotal } from "@/components/OwnTotal";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel } from "@/components/ui";
import type { Currency } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { adviseOn, CRASH, CUSHION_MONTHS, HOW_MUCH, type Means } from "@/lib/how-much";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

type Texts = Record<"monthly" | "savings" | "soon" | "crypto", string>;
/** Nothing at all is an answer too, but not for what someone needs to live. */
const isSum = (amount: number) => amount === 0 || isAmount(amount);

function Answer({ means, currency }: { means: Means; currency: Currency }) {
  const tr = useTr();
  const id = useId();
  const advice = adviseOn(means);
  const money = (amount: number) => formatUsd(amount, currency);
  const say = {
    debts: () => ({
      title: tr("Nothing yet: pay off your debts first"),
      text: tr(
        "A credit card or a loan like it often costs 15 to 30% a year. Paying it back earns you just that, for certain. No coin can promise as much."
      ),
    }),
    cushion: (missing: number) => ({
      title: tr("Nothing yet: put something aside first"),
      text:
        missing > 0
          ? tr(
              "You're {0} short of {1} months of expenses and what you need soon. Without that you might have to sell your coins just when they are down.",
              money(missing),
              CUSHION_MONTHS
            )
          : tr(
              "Your savings are just enough for {0} months of expenses and what you need soon.",
              CUSHION_MONTHS
            ),
    }),
    enough: (percent: number, most: number) => ({
      title: tr("You already have enough in crypto"),
      text: tr(
        "It is {0}% of what you could invest. Even the bolder advice stops at 5%, which would be {1} for you.",
        Math.round(percent),
        money(most)
      ),
    }),
  };
  const { title, text } =
    advice.state === "some"
      ? {
          title: tr("Up to about {0}", money(advice.more)),
          text: tr(
            "In a crash like earlier ones, {0} of your crypto could be gone. If that would keep you awake at night, put in less.",
            money(advice.lost)
          ),
        }
      : advice.state === "debts"
        ? say.debts()
        : advice.state === "cushion"
          ? say.cushion(advice.missing)
          : say.enough(advice.percent, advice.most);
  return (
    <>
      <section
        aria-label={tr("The answer")}
        aria-live="polite"
        className={`${cardClass} space-y-3 p-5 sm:p-6`}
      >
        <h2 className="text-3xl font-semibold">{title}</h2>
        <p className="max-w-prose text-soft">{text}</p>
      </section>
      {advice.state === "some" && (
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 id={id} className="text-lg font-medium">
            {tr("If you are more careful, or bolder")}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {tr(
              "Parts of the {0} that are left after your expenses and what you need soon",
              money(advice.free)
            )}
          </p>
          <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
            <thead>
              <tr className="text-left text-mute">
                <th className="py-2 font-normal">{tr("Part")}</th>
                <th className="py-2 text-right font-normal">{tr("All your crypto")}</th>
                <th className="py-2 pl-3 text-right font-normal">
                  {tr("Lost in a crash of {0}%", CRASH)}
                </th>
              </tr>
            </thead>
            <tbody>
              {advice.rows.map(({ percent, total, lost }) => (
                <tr key={percent} className="border-t border-line">
                  <th scope="row" className="py-2.5 text-left font-normal">
                    {percent}%
                  </th>
                  <td className="py-2.5 text-right">{money(total)}</td>
                  <td className="py-2.5 pl-3 text-right">{money(lost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}

/** An amount someone could afford to lose. Nothing that is typed leaves the browser. */
export function HowMuchView({
  start,
}: {
  start: { code: string; monthly: number; savings: number };
}) {
  const tr = useTr();
  const [code, setCode] = useState(start.code);
  const [hasDebts, setDebts] = useState(false);
  const [texts, setTexts] = useState<Texts>({
    monthly: plainNumber(start.monthly),
    savings: plainNumber(start.savings),
    soon: "0",
    crypto: "0",
  });
  const type = (name: keyof Texts) => (text: string) => setTexts({ ...texts, [name]: text });
  const monthly = readNumber(texts.monthly);
  const [savings, soon, crypto] = [texts.savings, texts.soon, texts.crypto].map(readNumber);
  const isRight = isAmount(monthly) && [savings, soon, crypto].every(isSum);
  const title = tr("How much should I put in?");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader title={title} subtitle={tr("An amount you could lose without it hurting you")}>
        <ShareLink path={HOW_MUCH} title={title} />
      </PageHeader>
      <section aria-label={tr("About your money")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MoneyFields
            label={tr("What you spend in a month")}
            code={code}
            text={texts.monthly}
            onType={type("monthly")}
            onAsk={(change) => change.code && setCode(change.code)}
          />
          <NumberField
            label={tr("Your savings, without crypto")}
            text={texts.savings}
            isRight={isSum(savings)}
            onType={type("savings")}
          />
          <NumberField
            label={tr("What you'll need of them within five years")}
            text={texts.soon}
            isRight={isSum(soon)}
            onType={type("soon")}
          />
          <NumberField
            label={tr("What you already have in crypto")}
            text={texts.crypto}
            isRight={isSum(crypto)}
            onType={type("crypto")}
          />
        </div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={hasDebts}
            onChange={() => setDebts(!hasDebts)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
          />
          <span>{tr("I have expensive debts, such as on a credit card")}</span>
        </label>
        <OwnTotal
          onUse={(totalUsd) => {
            setCode(tr.currency.code);
            type("crypto")(plainNumber(Math.round(totalUsd * tr.currency.perUsd)));
          }}
        />
        <p className="flex items-start gap-2 text-sm text-mute">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
          {tr("Nothing you type is saved or sent to Folioheron.")}
        </p>
      </section>
      {isRight ? (
        <Answer
          means={{ monthly, savings, soon, crypto, hasDebts }}
          currency={{ code, perUsd: 1 }}
        />
      ) : (
        <Notice tone="warning">{tr("Type a number in every field.")}</Notice>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "This is a rule of thumb, not advice for you in person. It sets aside {0} months of expenses and what you need soon, and takes 3% of the rest.",
              CUSHION_MONTHS
            )}
          </li>
          <li>
            {tr(
              "Bitcoin has lost about {0}% of its value several times, and many smaller coins never came back. Only put in what you could do without.",
              CRASH
            )}
          </li>
          <li>
            {tr(
              "You don't have to buy at once. The same small amount every month means that you never put in everything on a bad day."
            )}
          </li>
          <li>{tr("Never borrow money to buy crypto, whoever tells you to.")}</li>
        </ul>
      </Panel>
    </div>
  );
}
