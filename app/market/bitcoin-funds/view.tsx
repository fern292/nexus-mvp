"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { MoneyFields, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel } from "@/components/ui";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { formatUsd } from "@/lib/format";
import {
  FUNDS,
  FUNDS_CHECKED,
  FUNDS_PAGE,
  keptByFund,
  MOST_FUND_YEARS,
  yearsUntilDearer,
} from "@/lib/funds";
import { isAmount } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

/** The usual fund in the answer: what the largest one costs. */
const USUAL = FUNDS[0].funds.find(({ symbol }) => symbol === "IBIT")!;

const readYears = (text: string) => {
  const years = readNumber(text);
  return years > 0 && years <= MOST_FUND_YEARS ? years : null;
};
const readFee = (text: string) => {
  const fee = readNumber(text.replace("%", ""));
  return fee >= 0 && fee <= 20 ? fee : null;
};

/** What a fund costs next to the coin. Nothing that is typed leaves the browser. */
export function FundsView({ start }: { start: { code: string; amount: number } }) {
  const tr = useTr();
  const id = useId();
  const [code, setCode] = useState(start.code);
  const [texts, setTexts] = useState({
    amount: plainNumber(start.amount),
    years: "10",
    fee: "0.5",
  });
  const amount = readNumber(texts.amount);
  const years = readYears(texts.years);
  const fee = readFee(texts.fee);
  const type = (name: keyof typeof texts) => (text: string) => setTexts({ ...texts, [name]: text });
  const money = (value: number) => formatUsd(value, { code, perUsd: 1 });
  const isReady = isAmount(amount) && years !== null && fee !== null;
  const until = fee === null ? null : yearsUntilDearer(USUAL.yearly, fee);
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("A Bitcoin fund or the coin itself?")}
        subtitle={tr("What a fund at your bank or broker costs, next to owning the coin")}
      >
        <ShareLink path={FUNDS_PAGE} title={tr("A Bitcoin fund or the coin itself?")} />
      </PageHeader>
      <section aria-label={tr("Your purchase")} className={`${cardClass} p-5 sm:p-6`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <MoneyFields
            label={tr("You buy for")}
            code={code}
            text={texts.amount}
            onType={type("amount")}
            onAsk={(change) => change.code && setCode(change.code)}
          />
          <NumberField
            label={tr("Years you keep it")}
            text={texts.years}
            isRight={years !== null}
            onType={type("years")}
          />
          <NumberField
            label={tr("What an exchange charges you, in %")}
            text={texts.fee}
            isRight={fee !== null}
            onType={type("fee")}
          />
        </div>
        <p className="mt-3 text-sm">
          <Link href={EXCHANGE_FEES} className={linkClass}>
            {tr("What will my exchange charge me?")}
          </Link>
        </p>
      </section>
      {isReady ? (
        <>
          <section aria-label={tr("The answer")} className="grid gap-4 sm:grid-cols-2">
            <div className={`${cardClass} space-y-2 p-5 sm:p-6`}>
              <h2 className="text-[0.9375rem] text-mute">
                {tr("A fund like {0}, over {1} years", USUAL.symbol, years)}
              </h2>
              <p className="text-3xl font-semibold tabular-nums">
                {money(keptByFund(amount, USUAL.yearly, years))}
              </p>
              <p className="text-[0.9375rem] text-soft">
                {tr("{0}% every year, taken out of the fund a little each day", USUAL.yearly)}
              </p>
            </div>
            <div className={`${cardClass} space-y-2 p-5 sm:p-6`}>
              <h2 className="text-[0.9375rem] text-mute">{tr("The coin itself")}</h2>
              <p className="text-3xl font-semibold tabular-nums">{money((amount * fee) / 100)}</p>
              <p className="text-[0.9375rem] text-soft">
                {tr(
                  "When you buy, and about the same again if you sell. Keeping it costs nothing."
                )}
              </p>
            </div>
          </section>
          {until !== null && until > 0 && (
            <p className="max-w-prose text-soft">
              {until < 1
                ? tr("After less than a year the fund has cost you more than buying the coin.")
                : tr(
                    "After about {0} years the fund has cost you more than buying the coin.",
                    until.toLocaleString("en-US", { maximumFractionDigits: 1 })
                  )}
            </p>
          )}
          {FUNDS.map((group) => (
            <section key={group.id} className={`${cardClass} p-5 sm:p-6`}>
              <h2 id={`${id}-${group.id}`} className="text-lg font-medium">
                {tr(group.title)}
              </h2>
              <table
                aria-labelledby={`${id}-${group.id}`}
                className="mt-3 w-full text-[0.9375rem] tabular-nums"
              >
                <thead>
                  <tr className="text-left text-mute">
                    <th className="py-2 font-normal">{tr("Fund")}</th>
                    <th className="py-2 text-right font-normal">{tr("Each year")}</th>
                    <th className="py-2 text-right font-normal">{tr("Over {0} years", years)}</th>
                  </tr>
                </thead>
                <tbody>
                  {group.funds.map(({ symbol, name, yearly }) => (
                    <tr key={symbol} className="border-t border-line">
                      <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                        <span className="font-medium">{symbol}</span>{" "}
                        <span className="text-mute">{name}</span>
                      </th>
                      <td className="py-2.5 text-right">{yearly}%</td>
                      <td className="py-2.5 pl-3 text-right">
                        {money(keptByFund(amount, yearly, years))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </>
      ) : (
        <Notice tone="warning">{tr("Type a number in every field.")}</Notice>
      )}
      <Panel title={tr("What else is different")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "With a fund you own a share of a fund that holds bitcoins. You can't send or spend them. There is no recovery phrase to lose either."
            )}
          </li>
          <li>
            {tr(
              "With the coin in your own wallet nobody can freeze it, and nobody can help you if you lose the phrase."
            )}
          </li>
          <li>
            {tr(
              "A fund can sit in many retirement or savings accounts, which can save you tax. In some countries, coins kept for long are taxed less than funds. Look up the rules in yours."
            )}
          </li>
          <li>
            {tr(
              "Funds trade when the stock market is open. Bitcoin's price also moves at night and on weekends."
            )}
          </li>
          <li>
            {tr(
              "Your broker may add its own fee, and you pay a little more than you'd get when selling, for both."
            )}
          </li>
        </ul>
      </Panel>
      <p className="max-w-prose text-sm text-mute">
        {tr(
          "These amounts go by a price that stays the same. If it rises, a yearly fee takes more. This is no advice to buy either."
        )}{" "}
        {tr("Checked on {0}. Things may have changed since.", tr.day(FUNDS_CHECKED))}
      </p>
    </div>
  );
}
