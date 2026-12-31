"use client";

import Link from "next/link";
import { useState } from "react";
import { MoneyFields } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel } from "@/components/ui";
import type { Currency } from "@/lib/currency";
import {
  compareExchanges,
  EXCHANGE_FEES,
  type ExchangeCost,
  FEES_CHECKED,
} from "@/lib/exchange-fees";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

const WAYS = [
  ["atOnce", "Buy at once"],
  ["waiting", "Name a price and wait"],
  ["easy", "Simple screen"],
] as const;

function Exchange({ exchange, currency }: { exchange: ExchangeCost; currency: Currency }) {
  const tr = useTr();
  const { name, area, source, cost } = exchange;
  return (
    <li className={`${cardClass} space-y-3 p-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-medium">{name}</h2>
        <p className="text-[0.9375rem] text-mute">{tr(area)}</p>
      </div>
      <dl className="grid grid-cols-3 gap-3">
        {WAYS.map(([way, label]) => (
          <div key={way} className="flex flex-col justify-between">
            <dt className="text-sm text-mute">{tr(label)}</dt>
            <dd className="mt-1">
              <span className="block font-medium tabular-nums">
                {formatUsd(cost[way], currency)}
              </span>
              <span className="block text-sm text-mute">
                {exchange[way] === null ? tr("Varies") : `${exchange[way]}%`}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm">
        <a href={source} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {tr("Fees at {0}", new URL(source).hostname.replace("www.", ""))}
        </a>
      </p>
    </li>
  );
}

/** What each exchange keeps of the same purchase. What is typed never leaves the browser. */
export function ExchangeFeesView({ start }: { start: { code: string; amount: number } }) {
  const tr = useTr();
  const [code, setCode] = useState(start.code);
  const [text, setText] = useState(plainNumber(start.amount));
  const amount = readNumber(text);
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("What will my exchange charge me?")}
        subtitle={tr("What each one keeps of the same purchase, if you're new there")}
      >
        <ShareLink path={EXCHANGE_FEES} title={tr("What will my exchange charge me?")} />
      </PageHeader>
      <section aria-label={tr("Your purchase")} className={`${cardClass} p-5 sm:p-6`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <MoneyFields
            label={tr("You buy for")}
            code={code}
            text={text}
            onType={setText}
            onAsk={(change) => change.code && setCode(change.code)}
          />
        </div>
      </section>
      {isAmount(amount) ? (
        <ul className="grid gap-4 lg:grid-cols-2">
          {compareExchanges(amount).map((exchange) => (
            <Exchange key={exchange.id} exchange={exchange} currency={{ code, perUsd: 1 }} />
          ))}
        </ul>
      ) : (
        <Notice tone="warning">{tr("Type an amount above zero.")}</Notice>
      )}
      <Panel title={tr("How to pay less")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "Most exchanges have two screens. The simple one with a big Buy button usually costs the most. The other is called Advanced, Pro or Trade, and the same account works there."
            )}
          </li>
          <li>
            {tr(
              "On the simple screen a part of the cost often hides in the price. Compare the price you are offered with the one on Market Watch before you press Buy."
            )}
          </li>
          <li>
            {tr(
              "Naming a price and waiting is called a limit order. It costs less, but it may never be filled."
            )}
          </li>
          <li>
            {tr(
              "Paying by card costs extra nearly everywhere, often 2% to 4%. A bank transfer is usually free."
            )}
          </li>
          <li>
            {tr(
              "Taking coins out to your own wallet costs a fee too, and it differs a lot between exchanges."
            )}
          </li>
        </ul>
      </Panel>
      <p className="max-w-prose text-sm text-mute">
        {tr(
          "Folioheron isn't paid by any of them. A low fee doesn't make an exchange safe, and not every one takes people from your country."
        )}{" "}
        {tr("Checked on {0}. Things may have changed since.", tr.day(FEES_CHECKED))}
      </p>
    </div>
  );
}
