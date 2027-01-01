"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import { formatUsd } from "@/lib/format";
import { GET_PAID } from "@/lib/get-paid";
import { isAmount } from "@/lib/had-bought";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import {
  isFee,
  isFixed,
  SHOP_RULES,
  SHOP_SERVICES,
  SHOP_SWINGS,
  type ShopFees,
  shopFees,
  TAKE_CHECKED,
  TAKE_CRYPTO,
} from "@/lib/take-crypto";
import { readNumber } from "@/lib/typed-number";

function Answer({ fees }: { fees: ShopFees }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const { byCard, inCrypto, saved, fall } = shopFees(fees);
  const isCheaper = saved >= 0.01;
  const remarks: Remark[] = [
    isCheaper
      ? {
          tone: "good",
          title: tr("Crypto saves you {0} a month", say(saved)),
          text: tr("That is what you pay less in fees for the same sales."),
        }
      : {
          tone: "careful",
          title: tr("Crypto doesn't save you anything"),
          text: tr("With these numbers, cards cost the same or less."),
        },
  ];
  if (isCheaper) {
    remarks.push({
      tone: "careful",
      title: tr("Change the coins into money right away"),
      text: tr(
        "If their price falls by only {0} before you do, what you saved is gone.",
        `${fall.toFixed(1)}%`
      ),
    });
  }
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={remarks} />
      <h2 className="font-medium">{tr("Fees in a month")}</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {[
          { name: tr("Paid by card"), value: byCard },
          { name: tr("Paid in crypto"), value: inCrypto },
        ].map(({ name, value }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{say(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** What a shop pays for cards and for crypto. Nothing that is typed is sent. */
export function TakeCryptoView() {
  const tr = useTr();
  const [texts, setTexts] = useState({
    sales: "1,000",
    average: "40",
    card: "2.9",
    fixed: "0.30",
    crypto: "1.5",
  });
  const code = tr.currency.code;
  const fields: Array<{ id: keyof ShopFees; label: string; isFine: (n: number) => boolean }> = [
    {
      id: "sales",
      label: tr("What customers would pay in crypto in a month, in {0}", code),
      isFine: isAmount,
    },
    { id: "average", label: tr("What one customer usually pays, in {0}", code), isFine: isAmount },
    { id: "card", label: tr("Your card fee, in %"), isFine: isFee },
    { id: "fixed", label: tr("Fixed part of each card payment, in {0}", code), isFine: isFixed },
    { id: "crypto", label: tr("Fee for a payment in crypto, in %"), isFine: isFee },
  ];
  const read = (id: keyof ShopFees) => readNumber(texts[id]);
  const fees: ShopFees = {
    sales: read("sales"),
    average: read("average"),
    card: read("card"),
    fixed: read("fixed"),
    crypto: read("crypto"),
  };
  return (
    <MarketPage
      path={TAKE_CRYPTO}
      title={tr("Take crypto payments in my shop")}
      subtitle={tr("What it costs next to cards, and how to avoid price swings")}
      more={[
        { href: GET_PAID, label: tr("Get paid in crypto") },
        { href: PAID_IN_CRYPTO, label: tr("I get paid in crypto for my work") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          {fields.map(({ id, label, isFine }) => (
            <NumberField
              key={id}
              label={label}
              text={texts[id]}
              isRight={texts[id] === "" || isFine(fees[id])}
              onType={(text) => setTexts((old) => ({ ...old, [id]: text }))}
            />
          ))}
        </section>
        {fields.every(({ id, isFine }) => isFine(fees[id])) ? (
          <Answer fees={fees} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("How to avoid price swings")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {SHOP_SWINGS.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
      <Panel title={tr("Services that do it for you")}>
        <ul className="divide-y divide-line">
          {SHOP_SERVICES.map(({ name, url, text }) => (
            <li key={name} className="py-3">
              <OutsideLink href={url}>{name}</OutsideLink>
              <p className="text-[0.9375rem] text-soft">{tr(text)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(TAKE_CHECKED))}{" "}
          {tr("We earn nothing from these links.")}
        </p>
      </Panel>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {SHOP_RULES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
