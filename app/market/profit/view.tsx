"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, MoneyFields } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, Change, inputClass, linkClass, Notice, PageHeader } from "@/components/ui";
import type { Currency } from "@/lib/currency";
import { formatAmount, formatGain, formatPercent, formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import {
  type AskedTrade,
  isFee,
  OTHER_PRICES,
  plainNumber,
  profitPath,
  type Trade,
  workOutProfit,
} from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

const readFee = (text: string) => readNumber(text.replace("%", ""));

type Texts = Record<keyof Trade, string>;

function readTrade(texts: Texts): Trade | null {
  const trade = {
    amount: readNumber(texts.amount),
    buy: readNumber(texts.buy),
    sell: readNumber(texts.sell),
    buyFee: readFee(texts.buyFee),
    sellFee: readFee(texts.sellFee),
  };
  const { amount, buy, sell, buyFee, sellFee } = trade;
  return [amount, buy, sell].every(isAmount) && [buyFee, sellFee].every(isFee) ? trade : null;
}

function Field({
  label,
  text,
  isRight,
  onType,
}: {
  label: string;
  text: string;
  isRight: boolean;
  onType: (text: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={askLabel}>
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        maxLength={30}
        value={text}
        aria-invalid={!isRight}
        onChange={(e) => onType(e.target.value)}
        className={inputClass}
      />
    </div>
  );
}

function Answer({ trade, currency }: { trade: Trade; currency: Currency }) {
  const tr = useTr();
  const { coins, back, fees, profit, percent, breakEven } = workOutProfit(trade);
  const say = (amount: number) => formatUsd(amount, currency);
  const facts = [
    [tr("You get back"), say(back)],
    [tr("Fees altogether"), say(fees)],
    [tr("Coins you buy"), formatAmount(coins)],
    [tr("You lose nothing from a price of"), say(breakEven)],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="break-words text-2xl font-semibold">
          <Change percent={profit} text={formatGain(profit, currency)} />
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          {profit < 0
            ? tr("You would lose {0} of what you paid", formatPercent(-percent).replace("+", ""))
            : tr("You would gain {0} on what you paid", formatPercent(percent).replace("+", ""))}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mute">
        {tr("Taxes aren't in this. Your platform says how much it keeps when you buy and sell.")}
      </p>
    </section>
  );
}

/** What the same purchase would come to at other prices. */
function OtherPrices({ trade, currency }: { trade: Trade; currency: Currency }) {
  const tr = useTr();
  const id = useId();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("If the price does something else")}
      </h2>
      <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className="py-2 font-normal">{tr("Selling price")}</th>
            <th className="py-2 text-right font-normal">{tr("Gain or loss")}</th>
          </tr>
        </thead>
        <tbody>
          {OTHER_PRICES.map((change) => {
            const sell = trade.buy * (1 + change / 100);
            const { profit } = workOutProfit({ ...trade, sell });
            return (
              <tr key={change} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  {formatUsd(sell, currency)}{" "}
                  <span className="text-mute">
                    ({change > 0 && "+"}
                    {change}%)
                  </span>
                </th>
                <td className="py-2.5 text-right">
                  <Change percent={profit} text={formatGain(profit, currency)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

/** What buying and selling a coin would bring in. Nothing that is typed here leaves the browser. */
export function ProfitView({ start }: { start: AskedTrade }) {
  const tr = useTr();
  const [code, setCode] = useState(start.code);
  const [texts, setTexts] = useState<Texts>({
    amount: plainNumber(start.amount),
    buy: plainNumber(start.buy),
    sell: plainNumber(start.sell),
    buyFee: plainNumber(start.buyFee),
    sellFee: plainNumber(start.sellFee),
  });
  const trade = readTrade(texts);
  const currency = { code, perUsd: 1 };

  const type = (name: keyof Texts) => (text: string) => setTexts({ ...texts, [name]: text });
  const isPrice = (text: string) => isAmount(readNumber(text));

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Crypto profit calculator")}
        subtitle={tr("See what you would gain or lose when you sell, with the fees")}
      >
        <ShareLink
          path={trade ? profitPath({ ...trade, code }) : profitPath(start)}
          title={tr("Crypto profit calculator")}
        />
      </PageHeader>
      <section
        aria-label={tr("Your purchase and sale")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3`}
      >
        <MoneyFields
          label={tr("You pay, in {0}", code)}
          code={code}
          text={texts.amount}
          onType={type("amount")}
          onAsk={(change) => change.code && setCode(change.code)}
        />
        <Field
          label={tr("Price of one coin when you buy")}
          text={texts.buy}
          isRight={isPrice(texts.buy)}
          onType={type("buy")}
        />
        <Field
          label={tr("Price of one coin when you sell")}
          text={texts.sell}
          isRight={isPrice(texts.sell)}
          onType={type("sell")}
        />
        <Field
          label={tr("Fee when you buy, in %")}
          text={texts.buyFee}
          isRight={isFee(readFee(texts.buyFee))}
          onType={type("buyFee")}
        />
        <Field
          label={tr("Fee when you sell, in %")}
          text={texts.sellFee}
          isRight={isFee(readFee(texts.sellFee))}
          onType={type("sellFee")}
        />
      </section>
      {trade ? (
        <>
          <Answer trade={trade} currency={currency} />
          <OtherPrices trade={trade} currency={currency} />
        </>
      ) : (
        <Notice tone="warning">
          {tr("Type a number in every field, such as 100. A fee can be 0, and is less than 100.")}
        </Notice>
      )}
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/market/what-if" className={linkClass}>
          {tr("What if I had bought?")}
        </Link>
        <Link href="/market/buying-regularly" className={linkClass}>
          {tr("Buying regularly")}
        </Link>
        <Link href="/market/convert" className={linkClass}>
          {tr("Converter")}
        </Link>
        <Link href="/guides" className={linkClass}>
          {tr("Short guides")}
        </Link>
      </nav>
    </div>
  );
}
