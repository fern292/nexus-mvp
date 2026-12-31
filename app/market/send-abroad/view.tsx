"use client";

import { useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { CurrencySelect } from "@/components/CurrencyChoice";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Notice, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { DOLLARS } from "@/lib/currency";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { NETWORK_FEES } from "@/lib/fee-list";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import {
  type AbroadAnswer,
  compareAbroad,
  isCost,
  SEND_ABROAD,
  USUAL_COST,
  USUAL_COST_URL,
} from "@/lib/send-abroad";
import { readNumber } from "@/lib/typed-number";

function Answer({
  found,
  code,
  isAverage,
}: {
  found: AbroadAnswer;
  code: string;
  isAverage: boolean;
}) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code, perUsd: 1 });
  const { regular, crypto, regularCost, cryptoCost, better } = found;
  const gap = say(Math.abs(crypto - regular));
  const remarks: Record<AbroadAnswer["better"], Remark> = {
    crypto: {
      tone: "good",
      title: tr("{0} more arrives by crypto", gap),
      text: tr("Only if your family can turn coins into money at the cost you entered."),
    },
    regular: {
      tone: "good",
      title: tr("{0} more arrives by the regular transfer", gap),
      text: tr("It is also easier for both of you, and can be put right if something goes wrong."),
    },
    same: {
      tone: "good",
      title: tr("About the same arrives"),
      text: tr(
        "Then the regular transfer is the better choice. It is easier, and can be put right if something goes wrong."
      ),
    },
    wrong: {
      tone: "careful",
      title: tr("That can't be right"),
      text: tr(
        "More would arrive than the money is worth. Look at the amounts and the currency again."
      ),
    },
  };
  const ways = [
    { name: tr("Regular transfer"), arrives: regular, cost: regularCost },
    { name: tr("Crypto"), arrives: crypto, cost: cryptoCost },
  ];
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[remarks[better]]} />
      <dl className="grid gap-4 sm:grid-cols-2">
        {ways.map(({ name, arrives, cost }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{say(arrives)}</dd>
            <dd className="text-[0.9375rem] text-soft">
              {tr("{0}% is lost on the way", Math.max(0, cost).toFixed(1))}
            </dd>
          </div>
        ))}
      </dl>
      {isAverage && (
        <p className="text-[0.9375rem] text-mute">
          {tr(
            "You didn't enter what arrives, so this uses the average cost worldwide, {0}%.",
            USUAL_COST.toLocaleString(tr.locale)
          )}
        </p>
      )}
    </section>
  );
}

/** Sending money by crypto or the usual way. Nothing that is typed is sent. */
export function SendAbroadView() {
  const tr = useTr();
  const from = tr.currency.code;
  const [amount, setAmount] = useState("200");
  const [to, setTo] = useState(from === "MXN" ? DOLLARS.code : "MXN");
  const [arrives, setArrives] = useState("");
  const [buying, setBuying] = useState("1");
  const [selling, setSelling] = useState("1");
  const { data, error } = useApi<{ data: Record<string, number> }>("/api/market/rates");
  const rateOf = (code: string) => (code === DOLLARS.code ? 1 : data?.data[code]);
  const [mine, theirs] = [rateOf(from), rateOf(to)];
  const [sent, quoted, buy, sell] = [amount, arrives, buying, selling].map(readNumber);
  const isReady =
    isAmount(sent) && isCost(buy) && isCost(sell) && (arrives === "" || isAmount(quoted));
  return (
    <MarketPage
      path={SEND_ABROAD}
      title={tr("Send money abroad")}
      subtitle={tr("What arrives by crypto, and by a regular money transfer")}
      more={[
        { href: EXCHANGE_FEES, label: tr("What will my exchange charge me?") },
        { href: NETWORK_FEES, label: tr("What does it cost to send right now?") },
      ]}
    >
      <section
        aria-label={tr("Your question")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6`}
      >
        <NumberField
          label={tr("What you pay, in {0}", from)}
          text={amount}
          isRight={amount === "" || isAmount(sent)}
          onType={setAmount}
        />
        <div>
          <span className={askLabel} aria-hidden>
            {tr("Their currency")}
          </span>
          <CurrencySelect
            label={tr("Their currency")}
            value={to}
            onChoose={(code) => {
              setTo(code);
              setArrives("");
            }}
            className="min-h-[3rem] w-full"
          />
        </div>
        <div className="sm:col-span-2">
          <NumberField
            label={tr("What arrives by a regular service, in {0} (if you know)", to)}
            text={arrives}
            isRight={arrives === "" || isAmount(quoted)}
            onType={setArrives}
          />
        </div>
        <NumberField
          label={tr("What buying the coins costs you, in %")}
          text={buying}
          isRight={buying === "" || isCost(buy)}
          onType={setBuying}
        />
        <NumberField
          label={tr("What turning them into money costs there, in %")}
          text={selling}
          isRight={selling === "" || isCost(sell)}
          onType={setSelling}
        />
      </section>
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-40" />
      ) : !mine || !theirs ? (
        <Notice tone="warning">
          {tr("There is no exchange rate for this currency just now.")}
        </Notice>
      ) : isReady ? (
        <Answer
          found={compareAbroad(sent, theirs / mine, arrives === "" ? null : quoted, buy, sell)}
          code={to}
          isAverage={arrives === ""}
        />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("Enter the numbers, and the answer appears here.")}
        </p>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Look at what arrives, and not at the fee. Many services call themselves free, and hide their cost in a worse exchange rate."
            )}
          </li>
          <li>
            {tr(
              "The 1% for buying and for selling are only examples. Ask at both exchanges, as a card or cash often costs far more."
            )}
          </li>
          <li>
            {tr(
              "Digital dollars such as USDC keep their value on the way. Sending them costs cents on cheap networks, which isn't counted here."
            )}
          </li>
          <li>
            {tr(
              "First check that it is allowed there and that your family has a safe way to sell. Try it with a small amount."
            )}
          </li>
          <li>
            {tr(
              "Only send to people you know. Someone you met online who needs money by crypto is a scammer."
            )}
          </li>
        </ul>
        <p className="mt-2">
          <OutsideLink href={USUAL_COST_URL}>
            {tr("What the World Bank says it costs, country by country")}
          </OutsideLink>
        </p>
      </Panel>
    </MarketPage>
  );
}
