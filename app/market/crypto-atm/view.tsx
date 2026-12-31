"use client";

import { useState } from "react";
import { CoinField, NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink } from "@/components/MarketPage";
import { type Remark, Remarks } from "@/components/Remarks";
import { cardClass, Notice, Panel, Skeleton } from "@/components/ui";
import { ATM, ATM_NOTICE, atmCost, type AtmCost } from "@/lib/atm";
import { errorMessage } from "@/lib/client-api";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { SCAMMED } from "@/lib/scammed";
import { readNumber } from "@/lib/typed-number";
import { useCoin } from "@/lib/use-market";

const LOOKS: Record<AtmCost["level"], { tone: Remark["tone"]; text: string }> = {
  fair: { tone: "good", text: "That is a fair price, about as at an exchange." },
  high: { tone: "careful", text: "That is a lot. At an exchange you usually pay much less." },
  extreme: {
    tone: "stop",
    text: "That is very expensive. The price has to rise by even more than that before you are even.",
  },
  wrong: {
    tone: "careful",
    text: "You would get more than you pay. Look at the numbers again, as no machine does that.",
  },
};

function Answer({ paid, coins, price }: { paid: number; coins: number; price: number }) {
  const tr = useTr();
  const { worth, kept, percent, level } = atmCost(paid, coins, price);
  // Both are in their currency already.
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const facts = [
    [tr("You pay"), say(paid)],
    [tr("Your coins are worth"), say(worth)],
    [tr("The machine keeps"), say(kept)],
  ];
  const { tone, text } = LOOKS[level];
  const title =
    level === "wrong"
      ? tr("That can't be right")
      : tr("The machine keeps {0}%", Math.max(0, percent).toFixed(1));
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks remarks={[{ tone, title, text: tr(text) }]} />
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** What a crypto ATM really keeps. Nothing that is typed is sent. */
export function CryptoAtmView() {
  const tr = useTr();
  const [key, setKey] = useState("bitcoin");
  const [paid, setPaid] = useState("100");
  const [coins, setCoins] = useState("");
  const { data, error } = useCoin(key);
  const coin = data?.data.coin;
  const isRight = (text: string) => text === "" || isAmount(readNumber(text));
  const isReady = isAmount(readNumber(paid)) && isAmount(readNumber(coins));
  return (
    <MarketPage
      path={ATM}
      title={tr("Is this crypto ATM a good deal?")}
      subtitle={tr("See what the machine really keeps, before you put in any money")}
      more={[
        { href: EXCHANGE_FEES, label: tr("What will my exchange charge me?") },
        { href: SCAMMED, label: tr("I was scammed, what now?") },
      ]}
    >
      <Notice tone="error">
        {tr(
          "Did someone on the phone or in a message send you to this machine? Stop, and hang up. No authority, bank or company takes payments through a crypto ATM."
        )}
      </Notice>
      <section
        aria-label={tr("Your question")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-3 sm:p-6`}
      >
        <CoinField
          coin={coin}
          onPick={(next) => {
            setKey(next);
            setCoins("");
          }}
        />
        <NumberField
          label={tr("What you pay, in {0}", tr.currency.code)}
          text={paid}
          isRight={isRight(paid)}
          onType={setPaid}
        />
        <NumberField
          label={tr("How many coins you get")}
          text={coins}
          isRight={isRight(coins)}
          onType={setCoins}
        />
      </section>
      {error && !coin ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !coin ? (
        <Skeleton className="h-40" />
      ) : coin.price === null ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>{tr("No price")}</p>
      ) : isReady ? (
        <Answer
          paid={readNumber(paid)}
          coins={readNumber(coins)}
          price={coin.price * tr.currency.perUsd}
        />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "The machine shows how many coins you get before you pay. Enter both numbers, and the answer appears here."
          )}
        </p>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "According to the US Treasury, these machines take 7% to 20%. Part of it is often hidden in a worse price, and not called a fee."
            )}
          </li>
          <li>
            {tr(
              "Only send to a wallet of your own, and scan the code from your own phone. A code someone sent you leads to their wallet."
            )}
          </li>
          <li>
            {tr(
              "What you put in can't be called back. If it was a scam, call the company named on the machine and the police right away, and keep the receipt."
            )}
          </li>
        </ul>
        <p className="mt-2">
          <OutsideLink href={ATM_NOTICE}>{tr("The warning of the US Treasury")}</OutsideLink>
        </p>
      </Panel>
    </MarketPage>
  );
}
