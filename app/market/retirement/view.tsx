"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import { formatUsd } from "@/lib/format";
import { FUNDS_PAGE } from "@/lib/funds";
import { isAmount } from "@/lib/had-bought";
import { LIVE_OFF } from "@/lib/live-off";
import {
  comparePlans,
  IRS_LIMITS,
  isGrowth,
  isPart,
  isYears,
  type Plan,
  RETIREMENT,
  RETIREMENT_CHECKED,
  RETIREMENT_RULES,
  RETIREMENT_TIPS,
} from "@/lib/retirement";
import { readNumber } from "@/lib/typed-number";

function Answer({ plan }: { plan: Plan }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const found = comparePlans(plan);
  const inside = Math.max(found.fund, found.coins);
  const isFund = found.fund >= found.coins;
  const remark: Remark =
    inside > found.own
      ? {
          tone: "good",
          title: tr("The account leaves you {0} more", say(inside - found.own)),
          text: isFund
            ? tr("With these numbers, the fund is the cheapest way.")
            : tr("With these numbers, real coins in the account are the cheapest way."),
        }
      : {
          tone: "careful",
          title: tr("The account doesn't pay off with these numbers"),
          text: tr("Its fees cost more than the tax it saves you."),
        };
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[remark]} />
      <h2 className="font-medium">{tr("What you can take out in the end")}</h2>
      <dl className="space-y-4">
        {[
          { name: tr("Coins of your own, after tax"), value: found.own },
          { name: tr("A Bitcoin fund in a retirement account"), value: found.fund },
          { name: tr("Real coins in a retirement account"), value: found.coins },
        ].map(({ name, value }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{say(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mute">
        {tr(
          "Nobody knows how the price will move. For coins of your own, exchange fees aren't in it."
        )}
      </p>
    </section>
  );
}

/** Coins of one's own next to two kinds of retirement accounts. Nothing that is typed is sent. */
export function RetirementView() {
  const tr = useTr();
  const [typed, setTyped] = useState({
    amount: "5,000",
    years: "20",
    growth: "5",
    tax: "15",
    fund: "0.25",
    trade: "1",
  });
  const plan = Object.fromEntries(
    Object.entries(typed).map(([key, text]) => [key, readNumber(text)])
  ) as unknown as Plan;
  const fields: Array<{ key: keyof Plan; label: string; isRight: (value: number) => boolean }> = [
    {
      key: "amount",
      label: tr("What you put in once, in {0}", tr.currency.code),
      isRight: isAmount,
    },
    { key: "years", label: tr("For how many years"), isRight: isYears },
    { key: "growth", label: tr("How far the price goes up a year, in %"), isRight: isGrowth },
    { key: "tax", label: tr("Your tax on profits, in %"), isRight: isPart },
    { key: "fund", label: tr("What the fund costs a year, in %"), isRight: isPart },
    {
      key: "trade",
      label: tr("What the account with real coins takes per purchase and sale, in %"),
      isRight: isPart,
    },
  ];
  return (
    <MarketPage
      path={RETIREMENT}
      title={tr("Crypto in a retirement account")}
      subtitle={tr("Coins of your own, a fund or an account with real coins, after fees and taxes")}
      more={[
        { href: FUNDS_PAGE, label: tr("A Bitcoin fund or the coin itself?") },
        { href: LIVE_OFF, label: tr("Could I live off my coins?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          {fields.map(({ key, label, isRight }) => (
            <NumberField
              key={key}
              label={label}
              text={typed[key]}
              isRight={typed[key] === "" || isRight(plan[key])}
              onType={(text) => setTyped((all) => ({ ...all, [key]: text }))}
            />
          ))}
        </section>
        {fields.every(({ key, isRight }) => isRight(plan[key])) ? (
          <Answer plan={plan} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("The rules in the US")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {RETIREMENT_RULES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
        <p className="mt-3">
          <OutsideLink href={IRS_LIMITS}>
            {tr("The limits for 2027 from the US tax office")}
          </OutsideLink>
        </p>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(RETIREMENT_CHECKED))}
        </p>
      </Panel>
      <Panel title={tr("Before you open one")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {RETIREMENT_TIPS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
