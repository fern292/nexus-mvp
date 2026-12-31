"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, NumberedSteps, OutsideLink, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import {
  CHARITY,
  CHARITY_CHECKED,
  CHARITY_CHECKS,
  CHARITY_PAPERS,
  type GiftAnswer,
  giveCoins,
  HAD_FOR,
  IRS_CHARITY,
  IRS_SEARCH,
  isRate,
} from "@/lib/charity";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { readNumber } from "@/lib/typed-number";

function Answer({ worth, found: { best, tax } }: { worth: number; found: GiftAnswer }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const remarks: Record<GiftAnswer["best"], Remark> = {
    coins: {
      tone: "good",
      title: tr("Give the coins themselves"),
      text: tr(
        "If you sold them first, {0} would go to tax. The charity pays no tax when it sells them, and you can usually deduct their full value.",
        say(tax)
      ),
    },
    wait: {
      tone: "careful",
      title: tr("Wait until you had them for more than a year, if you can"),
      text: tr(
        "Until then, you can only deduct what you once paid for the coins, and not what they are worth now."
      ),
    },
    sell: {
      tone: "careful",
      title: tr("Sell first, and give the money"),
      text: tr(
        "These coins are worth less than you paid. If you sell them yourself, you can use the loss for your taxes. If you give them away, it is gone."
      ),
    },
    same: {
      tone: "good",
      title: tr("It makes no difference for your taxes"),
      text: tr("Without tax on a sale, do what is easier for you and the charity."),
    },
  };
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[remarks[best]]} />
      {best === "coins" && (
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            { name: tr("The charity gets, if you give the coins"), value: worth },
            { name: tr("If you sell, pay the tax and give the rest"), value: worth - tax },
          ].map(({ name, value }) => (
            <div key={name} className="min-w-0">
              <dt className="text-[0.9375rem] text-mute">{name}</dt>
              <dd className="break-words text-xl font-medium tabular-nums">{say(value)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-sm text-mute">
        {tr(
          "These are the rules in the US. In other countries, giving coins away can count as a sale. Ask before you send."
        )}
      </p>
    </section>
  );
}

/** Giving coins or money. Nothing that is typed is sent. */
export function GiveToCharityView() {
  const tr = useTr();
  const [worth, setWorth] = useState("1,000");
  const [paid, setPaid] = useState("200");
  const [rate, setRate] = useState("15");
  const [had, setHad] = useState("long");
  const [now, then, tax] = [worth, paid, rate].map(readNumber);
  const isPaid = then === 0 || isAmount(then);
  return (
    <MarketPage
      path={CHARITY}
      title={tr("Give crypto to charity")}
      subtitle={tr("Coins or money, how to check the charity, and which papers you need")}
      more={[
        { href: CHECK_WEBSITE, label: tr("Is this website real?") },
        { href: CHECK_ADDRESS, label: tr("Check an address before you send") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
            <NumberField
              label={tr("What the coins are worth now, in {0}", tr.currency.code)}
              text={worth}
              isRight={worth === "" || isAmount(now)}
              onType={setWorth}
            />
            <NumberField
              label={tr("What you paid for them, in {0}", tr.currency.code)}
              text={paid}
              isRight={paid === "" || isPaid}
              onType={setPaid}
            />
            <NumberField
              label={tr("Your tax on profits, in %")}
              text={rate}
              isRight={rate === "" || isRate(tax)}
              onType={setRate}
            />
          </section>
          <PickOne
            question="How long have you had them?"
            options={HAD_FOR}
            picked={had}
            onPick={setHad}
          />
        </div>
        {isAmount(now) && isPaid && isRate(tax) ? (
          <Answer worth={now} found={giveCoins(now, then, had === "long", tax)} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("Is it a real charity?")}>
        <NumberedSteps steps={CHARITY_CHECKS} />
        <p className="mt-3">
          <OutsideLink href={IRS_SEARCH}>{tr("The US list of charities")}</OutsideLink>
        </p>
      </Panel>
      <Panel title={tr("Papers for your taxes in the US")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {CHARITY_PAPERS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
        <p className="mt-3">
          <OutsideLink href={IRS_CHARITY}>
            {tr("What the US tax office says about giving coins")}
          </OutsideLink>
        </p>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(CHARITY_CHECKED))}
        </p>
      </Panel>
    </MarketPage>
  );
}
