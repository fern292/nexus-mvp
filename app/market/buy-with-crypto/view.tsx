"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { CasePicker } from "@/components/CasePicker";
import { useTr } from "@/components/Language";
import { MarketPage } from "@/components/MarketPage";
import { Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import {
  BUY_CASES,
  BUY_CHECKED,
  BUY_TAXES,
  BUY_WITH_CRYPTO,
  isGain,
  sellFor,
} from "@/lib/buy-with-crypto";
import { isRate } from "@/lib/charity";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { SET_ASIDE } from "@/lib/set-aside";
import { readNumber } from "@/lib/typed-number";

/** What to sell for something large, and how to go about it. Nothing that is typed is sent. */
export function BuyWithCryptoView() {
  const tr = useTr();
  const [need, setNeed] = useState("50,000");
  const [gain, setGain] = useState("100");
  const [rate, setRate] = useState("15");
  const [price, up, tax] = [need, gain, rate].map(readNumber);
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const isReady = isAmount(price) && isGain(up) && isRate(tax);
  const answer = isReady ? sellFor({ need: price, gain: up, rate: tax }) : null;
  return (
    <MarketPage
      path={BUY_WITH_CRYPTO}
      title={tr("Buy a house or car with crypto")}
      subtitle={tr("What the bank or seller wants to see, and what it means for taxes")}
      more={[
        { href: SET_ASIDE, label: tr("Money to set aside for taxes") },
        { href: "/portfolio/sell", label: tr("What if I sold today?") },
      ]}
    >
      <CasePicker question="What do you want to buy, and how?" cases={BUY_CASES}>
        <p className="text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(BUY_CHECKED))}
        </p>
      </CasePicker>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          <h2 className="text-lg font-medium">{tr("How much do I have to sell?")}</h2>
          <NumberField
            label={tr("What you have to pay, in {0}", tr.currency.code)}
            text={need}
            isRight={need === "" || isAmount(price)}
            onType={setNeed}
          />
          <NumberField
            label={tr("How far your coins are up since you bought them, in %")}
            text={gain}
            isRight={gain === "" || isGain(up)}
            onType={setGain}
          />
          <NumberField
            label={tr("Your tax on the gain, in %")}
            text={rate}
            isRight={rate === "" || isRate(tax)}
            onType={setRate}
          />
        </section>
        <section
          aria-label={tr("What you have to sell")}
          aria-live="polite"
          className={`${cardClass} space-y-3 p-5 sm:p-6`}
        >
          {answer ? (
            <>
              <Remarks
                remarks={[
                  {
                    tone: "good",
                    title: tr("Sell coins for {0}", say(answer.sell)),
                    text:
                      answer.tax < 0.01
                        ? tr("No tax is due with these numbers.")
                        : tr("Keep {0} of it for taxes, and pay with the rest.", say(answer.tax)),
                  },
                ]}
              />
              <p className="text-sm text-mute">
                {tr("An estimate without the fees of your exchange. Are your coins down? Enter 0.")}
              </p>
            </>
          ) : (
            <p className="text-soft">{tr("Enter the numbers, and the answer appears here.")}</p>
          )}
        </section>
      </div>
      <Panel title={tr("What it means for taxes")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {BUY_TAXES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
