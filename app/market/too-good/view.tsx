"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import { formatUsd } from "@/lib/format";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { STAKING } from "@/lib/staking";
import {
  EVERY,
  type Every,
  FAILED_OFFERS,
  isOffer,
  type Offer,
  OFFER_ALERT,
  TOO_GOOD,
  USUAL_CHECKED,
  USUAL_RATES,
  yearlyOffer,
} from "@/lib/too-good";
import { readNumber } from "@/lib/typed-number";

const LOOKS: Record<Offer["level"], { tone: Remark["tone"]; text: string }> = {
  usual: {
    tone: "good",
    text: "The rate itself is nothing unusual. Still look at who pays it, and whether you can take your money out any time.",
  },
  high: {
    tone: "careful",
    text: "That is well above what is usual. It pays for a risk, and you should be able to say which. If they can't tell you, leave it.",
  },
  extreme: {
    tone: "stop",
    text: "Nobody can pay that for long. Offers like this mostly pay old customers with the money of new ones, until it stops.",
  },
};

/** Beyond this, the exact number doesn't matter. */
const HUGE = 1e6;

function Answer({ percent, every }: { percent: number; every: Every }) {
  const tr = useTr();
  const { yearly, level } = yearlyOffer(percent, every);
  const { tone, text } = LOOKS[level];
  const isHuge = yearly > HUGE;
  const rate = isHuge
    ? tr("More than a million percent a year")
    : tr("{0}% a year", yearly.toLocaleString(tr.locale, { maximumFractionDigits: 1 }));
  // An example in round numbers, in their currency.
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-3 p-5 sm:p-6`}
    >
      <Remarks remarks={[{ tone, title: rate, text: tr(text) }]} />
      {!isHuge && (
        <p className="text-soft">
          {tr("They promise to turn {0} into {1} in a year.", say(100), say(100 + yearly))}
        </p>
      )}
    </section>
  );
}

/** Whether promised interest can be true. Nothing that is typed is sent. */
export function TooGoodView() {
  const tr = useTr();
  const [text, setText] = useState("");
  const [every, setEvery] = useState<string>("month");
  const percent = readNumber(text.replace(/\s*%\s*$/, ""));
  return (
    <MarketPage
      path={TOO_GOOD}
      title={tr("Is this interest rate too good to be true?")}
      subtitle={tr("What it comes to in a year, and how similar offers ended")}
      more={[
        { href: SCAM_CHECK, label: tr("Is this a crypto scam?") },
        { href: STAKING, label: tr("Staking calculator") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section aria-label={tr("Your question")} className={`${cardClass} p-5 sm:p-6`}>
            <NumberField
              label={tr("What they promise, in percent")}
              text={text}
              isRight={text === "" || isOffer(percent)}
              onType={setText}
            />
          </section>
          <PickOne
            question="How often do they pay that?"
            options={[...EVERY]}
            picked={every}
            onPick={setEvery}
          />
        </div>
        <div className="space-y-5">
          {isOffer(percent) ? (
            <Answer percent={percent} every={every as Every} />
          ) : (
            <p className={`${cardClass} p-6 text-soft`}>
              {tr("Type in the promise, such as 1% a day, and the answer appears here.")}
            </p>
          )}
          <Panel title={tr("What is usual, a year")}>
            <dl className="divide-y divide-line text-[0.9375rem]">
              {USUAL_RATES.map(({ text: what, rate }) => (
                <div key={what} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-soft">{tr(what)}</dt>
                  <dd className="shrink-0 font-medium tabular-nums">
                    {tr("About {0}%", rate.toLocaleString(tr.locale))}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm text-mute">
              {tr("Checked on {0}. Things may have changed since.", tr.day(USUAL_CHECKED))}{" "}
              {tr("In countries where prices rise fast, rates in their own money are higher.")}
            </p>
          </Panel>
        </div>
      </div>
      <Panel title={tr("How such offers ended")}>
        <ul className="grid gap-5 md:grid-cols-3">
          {FAILED_OFFERS.map(({ name, text: what, url }) => (
            <li key={name} className="min-w-0">
              <h3 className="font-medium">{name}</h3>
              <p className="text-[0.9375rem] text-soft">{tr(what)}</p>
              <OutsideLink href={url}>{tr("What the authorities say about {0}", name)}</OutsideLink>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr("“Guaranteed”, “no risk” and “only today” are the words of a scam, at any rate.")}
          </li>
          <li>
            {tr(
              "That you were paid at first proves nothing. Scammers let people take out a little, so that they put in more."
            )}
          </li>
          <li>{tr("Money at a crypto service isn't protected the way money at a bank is.")}</li>
        </ul>
        <p className="mt-2">
          <OutsideLink href={OFFER_ALERT}>{tr("The warning of the US authorities")}</OutsideLink>
        </p>
      </Panel>
    </MarketPage>
  );
}
