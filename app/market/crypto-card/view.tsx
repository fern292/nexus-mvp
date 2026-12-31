"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, PickOne } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import {
  type CardAnswer,
  compareCards,
  CRYPTO_CARD,
  isPrice,
  isShare,
  PAY_WITH,
} from "@/lib/crypto-card";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { PROFIT } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

function Answer({ found: { crypto, normal, tax, better } }: { found: CardAnswer }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const gap = say(Math.abs(crypto - normal));
  const remarks: Record<CardAnswer["better"], Remark> = {
    crypto: {
      tone: "good",
      title: tr("The crypto card brings you {0} more a year", gap),
      text: tr(
        "Only as long as it keeps paying that much back. Many cards lowered it after a while."
      ),
    },
    normal: {
      tone: "careful",
      title: tr("Your normal card is better by {0} a year", gap),
      text: tr("With the numbers you entered, the crypto card isn't worth it."),
    },
    same: {
      tone: "good",
      title: tr("It makes no real difference"),
      text: tr("Then your normal card is easier, as there is less to keep track of."),
    },
  };
  const cards = [
    { name: tr("Crypto card"), value: crypto },
    { name: tr("Your normal card"), value: normal },
  ];
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[remarks[better]]} />
      <dl className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ name, value }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{say(Math.abs(value))}</dd>
            <dd className="text-[0.9375rem] text-soft">
              {value < 0 ? tr("is what it costs you in a year") : tr("is what you get in a year")}
            </dd>
          </div>
        ))}
      </dl>
      {tax > 0 && (
        <p className="text-[0.9375rem] text-soft">
          {tr("This includes {0} of tax on the profit of the coins you spend.", say(tax))}
        </p>
      )}
    </section>
  );
}

/** What a crypto card brings or costs. Nothing that is typed is sent. */
export function CryptoCardView() {
  const tr = useTr();
  const [spend, setSpend] = useState("500");
  const [back, setBack] = useState("2");
  const [fee, setFee] = useState("0");
  const [normalBack, setNormalBack] = useState("1");
  const [payWith, setPayWith] = useState("money");
  const [lost, setLost] = useState("1");
  const [up, setUp] = useState("0");
  const [tax, setTax] = useState("15");
  const isCoins = payWith === "coins";
  const use = {
    spend: readNumber(spend),
    back: readNumber(back),
    fee: readNumber(fee),
    normalBack: readNumber(normalBack),
    lost: isCoins ? readNumber(lost) : 0,
    up: isCoins ? readNumber(up) : 0,
    tax: isCoins ? readNumber(tax) : 0,
  };
  const isReady =
    isAmount(use.spend) &&
    isPrice(use.fee) &&
    isPrice(use.up) &&
    [use.back, use.normalBack, use.lost, use.tax].every(isShare);
  const share = (label: string, text: string, onType: (text: string) => void) => (
    <NumberField
      label={label}
      text={text}
      isRight={text === "" || isShare(readNumber(text))}
      onType={onType}
    />
  );
  const { code } = tr.currency;
  return (
    <MarketPage
      path={CRYPTO_CARD}
      title={tr("Is a crypto card worth it?")}
      subtitle={tr("What it brings or costs in a year, next to your normal card")}
      more={[
        { href: EXCHANGE_FEES, label: tr("What will my exchange charge me?") },
        { href: PROFIT, label: tr("Crypto profit calculator") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section
            aria-label={tr("Your question")}
            className={`${cardClass} grid items-end gap-4 p-5 sm:grid-cols-2 sm:p-6`}
          >
            <NumberField
              label={tr("What you spend in a month, in {0}", code)}
              text={spend}
              isRight={spend === "" || isAmount(use.spend)}
              onType={setSpend}
            />
            <NumberField
              label={tr("What the crypto card costs in a month, in {0}", code)}
              text={fee}
              isRight={fee === "" || isPrice(use.fee)}
              onType={setFee}
            />
            {share(tr("What it pays back, in %"), back, setBack)}
            {share(tr("What your normal card pays back, in %"), normalBack, setNormalBack)}
          </section>
          <PickOne
            question="What would you pay with?"
            options={PAY_WITH}
            picked={payWith}
            onPick={setPayWith}
          />
          {isCoins && (
            <section
              aria-label={tr("About your coins")}
              className={`${cardClass} grid items-end gap-4 p-5 sm:grid-cols-2 sm:p-6`}
            >
              {share(tr("What is lost when the card sells coins, in %"), lost, setLost)}
              <NumberField
                label={tr("How far your coins are up since you bought them, in %")}
                text={up}
                isRight={up === "" || isPrice(use.up)}
                onType={setUp}
              />
              {share(tr("Your tax on profits, in %"), tax, setTax)}
            </section>
          )}
        </div>
        {isReady ? (
          <Answer found={compareCards(use)} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "“No fees” is rarely the whole story. Many cards sell your coins below the market price, and don't say by how much."
            )}
          </li>
          <li>
            {tr(
              "In the US and many other countries, each payment with coins is a sale. Every coffee then belongs in your tax return."
            )}
          </li>
          <li>
            {tr(
              "Look for what else it costs: loading the card, paying abroad, cash from a machine, and months in which you don't use it."
            )}
          </li>
          <li>
            {tr(
              "Is the reward paid in the card's own coin? Then it is worth only what that coin is worth when you sell it."
            )}
          </li>
          <li>
            {tr(
              "Do you have to lock coins away for a higher reward? If their price falls, that can cost far more than the card ever brings."
            )}
          </li>
          <li>
            {tr(
              "What is on such a card is usually not protected like money at a bank. Keep only what you will soon spend there."
            )}
          </li>
        </ul>
      </Panel>
    </MarketPage>
  );
}
