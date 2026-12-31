"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import { isRate } from "@/lib/charity";
import { formatUsd } from "@/lib/format";
import { GET_PAID } from "@/lib/get-paid";
import { isAmount } from "@/lib/had-bought";
import {
  INVOICE,
  IRS_PAID,
  isFall,
  PAID_CHECKED,
  PAID_IN_CRYPTO,
  PAID_TIPS,
  payLeft,
} from "@/lib/paid-in-crypto";
import { SET_ASIDE } from "@/lib/set-aside";
import { readNumber } from "@/lib/typed-number";

function Answer({ pay, rate, fall }: { pay: number; rate: number; fall: number }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const { tax, aside, kept } = payLeft(pay, rate, fall);
  const remarks: Remark[] = [
    {
      tone: "good",
      title: tr("Change {0} into money right away, for taxes", say(tax)),
      text: tr("The tax goes by the price on the day you were paid, even if the coins fall later."),
    },
  ];
  if (kept < 0) {
    remarks.push({
      tone: "stop",
      title: tr("Otherwise your coins may not even pay the tax"),
      text: tr("With this fall, {0} would be missing.", say(-kept)),
    });
  }
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={remarks} />
      <h2 className="font-medium">
        {tr("What you have left after tax, if the price falls that far")}
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {[
          { name: tr("Tax changed into money at once"), value: aside },
          { name: tr("Everything kept in coins"), value: kept },
        ].map(({ name, value }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{say(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mute">
        {tr("Without the tax on a later sale, which depends on when you sell.")}
      </p>
    </section>
  );
}

/** Pay in coins and its tax. Nothing that is typed is sent. */
export function PaidInCryptoView() {
  const tr = useTr();
  const [pay, setPay] = useState("1,000");
  const [rate, setRate] = useState("30");
  const [fall, setFall] = useState("50");
  const [worth, tax, fell] = [pay, rate, fall].map(readNumber);
  return (
    <MarketPage
      path={PAID_IN_CRYPTO}
      title={tr("I get paid in crypto for my work")}
      subtitle={tr("What to put on an invoice, and how much to keep for taxes")}
      more={[
        { href: GET_PAID, label: tr("Get paid in crypto") },
        { href: SET_ASIDE, label: tr("Money to set aside for taxes") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          <NumberField
            label={tr("What the coins were worth when you got them, in {0}", tr.currency.code)}
            text={pay}
            isRight={pay === "" || isAmount(worth)}
            onType={setPay}
          />
          <NumberField
            label={tr("Your tax on pay, in %")}
            text={rate}
            isRight={rate === "" || isRate(tax)}
            onType={setRate}
          />
          <NumberField
            label={tr("How far the price falls before the tax is due, in %")}
            text={fall}
            isRight={fall === "" || isFall(fell)}
            onType={setFall}
          />
        </section>
        {isAmount(worth) && isRate(tax) && isFall(fell) ? (
          <Answer pay={worth} rate={tax} fall={fell} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("What to put on your invoice")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {INVOICE.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {PAID_TIPS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
        <p className="mt-3">
          <OutsideLink href={IRS_PAID}>
            {tr("What the US tax office says about digital assets")}
          </OutsideLink>
        </p>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(PAID_CHECKED))}
        </p>
      </Panel>
    </MarketPage>
  );
}
