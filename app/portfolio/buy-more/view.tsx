"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { buyMore, type HeldCost, OTHER_AMOUNTS, untilEven } from "@/lib/buy-more";
import { errorMessage, useApi } from "@/lib/client-api";
import { formatPercent } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import type { Tr } from "@/lib/language";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

/** What has to happen to the price until the coins are worth what they cost. */
function sayEven(percent: number, tr: Tr) {
  const size = formatPercent(Math.abs(percent)).replace("+", "");
  if (Math.abs(percent) < 0.05) return tr("That is what it costs now.");
  return percent > 0
    ? tr("The price has to rise {0} until your coins are worth what you paid.", size)
    : tr("The price can fall {0} until your coins are worth less than you paid.", size);
}

function Answer({ own, spend, price }: { own: HeldCost; spend: number; price: number }) {
  const tr = useTr();
  const id = useId();
  const before = own.averageUsd!;
  const { bought, averageUsd } = buyMore(own, spend, price);
  const symbol = own.coin.symbol || own.coin.name;
  const facts = [
    [tr("Your average price now"), tr.usd(before)],
    [tr("You'd get"), `${tr.amount(bought)} ${symbol}`],
    [tr("You'd have"), `${tr.amount(own.amount + bought)} ${symbol}`],
  ];
  return (
    <>
      <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
        <div>
          <h2 className="break-words text-2xl font-semibold">
            {tr("Your new average price: {0}", tr.usd(averageUsd))}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-soft">
            {sayEven(untilEven(averageUsd, own.priceUsd), tr)}
          </p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[0.9375rem] text-mute">{label}</dt>
              <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 id={id} className="text-lg font-medium">
          {tr("If you spent another amount")}
        </h2>
        <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
          <thead>
            <tr className="text-left text-mute">
              <th className="py-2 font-normal">{tr("You spend")}</th>
              <th className="py-2 text-right font-normal">{tr("New average price")}</th>
            </tr>
          </thead>
          <tbody>
            {OTHER_AMOUNTS.map((times) => (
              <tr key={times} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  {tr.usd(spend * times)}
                </th>
                <td className="py-2.5 text-right">
                  {tr.usd(buyMore(own, spend * times, price).averageUsd)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Ask({ held }: { held: HeldCost[] }) {
  const tr = useTr();
  const id = useId();
  const { code, perUsd } = tr.currency;
  const [contract, setContract] = useState(
    (held.find((h) => h.averageUsd !== null) ?? held[0]).coin.contract
  );
  const [spend, setSpend] = useState("100");
  // Nothing typed means the price of now, also after choosing another coin.
  const [price, setPrice] = useState<string | null>(null);
  const own = held.find((h) => h.coin.contract === contract) ?? held[0];
  const priceText = price ?? plainNumber(Number((own.priceUsd * perUsd).toPrecision(6)));
  const spendUsd = readNumber(spend) / perUsd;
  const priceUsd = price === null ? own.priceUsd : readNumber(price) / perUsd;
  const isRight = isAmount(spendUsd) && isAmount(priceUsd);
  return (
    <>
      <section
        aria-label={tr("Your purchase")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-3 sm:p-6`}
      >
        <div>
          <label htmlFor={id} className={askLabel}>
            {tr("Coin")}
          </label>
          <Select
            id={id}
            className="w-full"
            value={own.coin.contract}
            onChange={(e) => {
              setContract(e.target.value);
              setPrice(null);
            }}
          >
            {held.map(({ coin }) => (
              <option key={coin.contract} value={coin.contract}>
                {coin.name}
              </option>
            ))}
          </Select>
        </div>
        <NumberField
          label={tr("You spend, in {0}", code)}
          text={spend}
          isRight={isAmount(spendUsd)}
          onType={setSpend}
        />
        <NumberField
          label={tr("Price of one coin, in {0}", code)}
          text={priceText}
          isRight={isAmount(priceUsd)}
          onType={setPrice}
        />
      </section>
      {own.averageUsd === null ? (
        <section className={`${cardClass} flex gap-3 p-5 sm:p-6`}>
          <TokenMark contract={own.coin.contract} coinId={own.coin.id} />
          <p className="min-w-0 text-[0.9375rem]">
            {tr("Folioheron doesn't know what your {0} cost.", own.coin.name)}{" "}
            <Link
              href={`/portfolio/${encodeURIComponent(own.coin.contract)}`}
              className={linkClass}
            >
              {tr("Write down what you paid")}
            </Link>
          </p>
        </section>
      ) : isRight ? (
        <Answer own={own} spend={spendUsd} price={priceUsd} />
      ) : (
        <Notice tone="warning">{tr("Type a number in every field.")}</Notice>
      )}
      {own.averageUsd !== null && own.known < own.amount * 0.999 && (
        <p className="text-[0.9375rem] text-mute">
          {tr(
            "This goes by {0} of your {1} {2}, as nobody wrote down what the others cost.",
            tr.amount(own.known),
            tr.amount(own.amount),
            own.coin.symbol || own.coin.name
          )}
        </p>
      )}
    </>
  );
}

/** What buying more of a coin would do to its average price. Nothing that is typed is sent. */
export function BuyMoreView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: HeldCost[] }>("/api/buy-more");
  const held = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What if I buy more?")}
        subtitle={tr("See your new average price before you buy. Nothing is bought.")}
      />
      {error && !held ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !held ? (
        <Skeleton className="h-96" />
      ) : held.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("Add a coin to your portfolio first. Then you can see what buying more would do.")}
        </p>
      ) : (
        <Ask held={held} />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "A lower average looks good, but it also means more of your money is in this one coin. If it keeps falling, you lose more."
            )}
          </li>
          <li>
            {tr(
              "An exchange keeps a fee, so you'd get a little less. Add the fee to the price to be exact."
            )}
          </li>
          <li>
            {tr(
              "Some countries don't go by an average for taxes. What if I sold today? shows it the way yours does."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
