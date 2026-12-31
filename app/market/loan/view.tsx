"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { MoneyFields, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel } from "@/components/ui";
import type { Currency } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import {
  afterFall,
  type AskedLoan,
  FALLS,
  isLimit,
  type Loan,
  LOAN_WATCH,
  loanPath,
  SAFE_FROM,
  workOutLoan,
} from "@/lib/loan";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

const readLimit = (text: string) => readNumber(text.replace("%", ""));
/** With one digit after the point, unless that is a zero. */
const percent = (n: number) => `${Number(n.toFixed(1))}%`;

type Texts = Record<keyof Loan, string>;

function readTexts(texts: Texts): Loan | null {
  const loan = {
    amount: readNumber(texts.amount),
    coins: readNumber(texts.coins),
    price: readNumber(texts.price),
    limit: readLimit(texts.limit),
  };
  return [loan.amount, loan.coins, loan.price].every(isAmount) && isLimit(loan.limit) ? loan : null;
}

function Answer({ loan, currency }: { loan: Loan; currency: Currency }) {
  const tr = useTr();
  const { level, soldAt, room, safeLoan } = workOutLoan(loan);
  const say = (amount: number) => formatUsd(amount, currency);
  const facts = [
    [tr("Your loan is now"), tr("{0} of what they are worth", percent(level))],
    [tr("The lender sells once it is"), tr("{0} of what they are worth", percent(loan.limit))],
    [tr("To get through a fall of {0}, borrow at most", `${SAFE_FROM}%`), say(safeLoan)],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      {room > 0 ? (
        <div>
          <h2 className="break-words text-2xl font-semibold">
            {tr("Your coins are sold at {0} each", say(soldAt))}
          </h2>
          <p className={`mt-1 text-[0.9375rem] ${room < 25 ? "text-warn" : "text-mute"}`}>
            {tr("The price can fall {0} until then.", percent(room))}
          </p>
        </div>
      ) : (
        <Notice tone="error">
          {tr("This loan is too large for these coins. The lender would sell them right away.")}
        </Notice>
      )}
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

function Falls({ loan, currency }: { loan: Loan; currency: Currency }) {
  const tr = useTr();
  const id = useId();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("If the price falls")}
      </h2>
      <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className="py-2 font-normal">{tr("Price of one coin")}</th>
            <th className="py-2 text-right font-normal">{tr("What happens")}</th>
          </tr>
        </thead>
        <tbody>
          {FALLS.map((fall) => {
            const { price, level, isSold } = afterFall(loan, fall);
            return (
              <tr key={fall} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  {formatUsd(price, currency)} <span className="text-mute">(-{fall}%)</span>
                </th>
                <td className={`py-2.5 text-right ${isSold ? "text-loss" : ""}`}>
                  {isSold
                    ? tr("The lender sells")
                    : tr("You keep them, the loan is {0}", percent(level))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-mute">
        {tr("The last one is what Bitcoin lost from November 2021 to November 2022.")}
      </p>
    </section>
  );
}

/** When a lender would sell the coins behind a loan. Nothing that is typed here leaves the browser. */
export function LoanView({ start }: { start: AskedLoan }) {
  const tr = useTr();
  const [code, setCode] = useState(start.code);
  const [texts, setTexts] = useState<Texts>({
    amount: plainNumber(start.amount),
    coins: plainNumber(start.coins),
    price: plainNumber(start.price),
    limit: plainNumber(start.limit),
  });
  const loan = readTexts(texts);
  const currency = { code, perUsd: 1 };
  const type = (name: keyof Texts) => (text: string) => setTexts({ ...texts, [name]: text });

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Crypto loan calculator")}
        subtitle={tr("See at which price a lender would sell the coins you put up for a loan")}
      >
        <ShareLink
          path={loanPath(loan ? { ...loan, code } : start)}
          title={tr("Crypto loan calculator")}
        />
      </PageHeader>
      <section
        aria-label={tr("Your loan")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3`}
      >
        <MoneyFields
          label={tr("You borrow, in {0}", code)}
          code={code}
          text={texts.amount}
          onType={type("amount")}
          onAsk={(change) => change.code && setCode(change.code)}
        />
        <NumberField
          label={tr("Coins you put up")}
          text={texts.coins}
          isRight={isAmount(readNumber(texts.coins))}
          onType={type("coins")}
        />
        <NumberField
          label={tr("Price of one coin now")}
          text={texts.price}
          isRight={isAmount(readNumber(texts.price))}
          onType={type("price")}
        />
        <NumberField
          label={tr("The lender sells at, in %")}
          text={texts.limit}
          isRight={isLimit(readLimit(texts.limit))}
          onType={type("limit")}
        />
      </section>
      {loan ? (
        <>
          <Answer loan={loan} currency={currency} />
          <Falls loan={loan} currency={currency} />
        </>
      ) : (
        <Notice tone="warning">
          {tr("Type a number in every field. The lender sells at 100% or less.")}
        </Notice>
      )}
      <p>
        <Link href={LOAN_WATCH} className={linkClass}>
          {tr("Save a loan and get a warning before your coins are sold")}
        </Link>
      </p>
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Each lender has its own level, often lower for small coins. It is called the liquidation threshold or liquidation LTV."
            )}
          </li>
          <li>
            {tr(
              "Interest makes the loan larger every day, so the price at which your coins are sold rises too. Lenders often keep a fee when they sell."
            )}
          </li>
          <li>
            {tr(
              "A lender that goes bankrupt may not give your coins back. That happened with Celsius and BlockFi in 2022."
            )}
          </li>
        </ul>
      </Panel>
      <nav aria-label={tr("More to look at")} className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/market/how-bumpy" className={linkClass}>
          {tr("How bumpy is a coin?")}
        </Link>
        <Link href="/market/profit" className={linkClass}>
          {tr("Crypto profit calculator")}
        </Link>
        <Link href="/tools" className={linkClass}>
          {tr("All tools")}
        </Link>
      </nav>
    </div>
  );
}
