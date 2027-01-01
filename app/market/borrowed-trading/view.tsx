"use client";

import { useState } from "react";
import { NumberField } from "@/components/AskFields";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink, PickOne } from "@/components/MarketPage";
import { Remarks } from "@/components/Remarks";
import { cardClass, Panel } from "@/components/ui";
import {
  BORROWED_CHECKED,
  BORROWED_NOTES,
  BORROWED_SAFER,
  BORROWED_TRADING,
  type BorrowedTrade,
  CFTC_PAGE,
  isReserve,
  isTimes,
  TIMES,
  WAYS,
  wayToZero,
  workOutTrade,
} from "@/lib/borrowed-trading";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { ORDER_TYPES } from "@/lib/order-types";
import { PRACTICE } from "@/lib/practice";
import { readNumber } from "@/lib/typed-number";

const percent = (value: number) => `${value.toFixed(1)}%`;

function Answer({ trade }: { trade: BorrowedTrade }) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, { code: tr.currency.code, perUsd: 1 });
  const { size, way, perPercent } = workOutTrade(trade);
  const title =
    way < 0.05
      ? tr("The exchange would close this trade at once")
      : trade.isUp
        ? tr("If the price falls by {0}, your {1} are gone", percent(way), say(trade.own))
        : tr("If the price rises by {0}, your {1} are gone", percent(way), say(trade.own));
  return (
    <section
      aria-label={tr("The answer")}
      aria-live="polite"
      className={`${cardClass} space-y-5 p-5 sm:p-6`}
    >
      <Remarks
        remarks={[
          {
            tone: way < 30 ? "stop" : "careful",
            title,
            text: tr(
              "The exchange then closes the trade, even if the price comes back a minute later."
            ),
          },
        ]}
      />
      <dl className="grid gap-4 sm:grid-cols-2">
        {[
          { name: tr("What you really trade with"), value: say(size) },
          { name: tr("Won or lost with each 1% the price moves"), value: say(perPercent) },
        ].map(({ name, value }) => (
          <div key={name} className="min-w-0">
            <dt className="text-[0.9375rem] text-mute">{name}</dt>
            <dd className="break-words text-xl font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h2 className="font-medium">{tr("How far the price may move against you")}</h2>
        <dl className="mt-2 divide-y divide-line">
          {TIMES.map((times) => {
            const wayOut = wayToZero({ ...trade, times });
            return (
              <div key={times} className="flex justify-between gap-4 py-2">
                <dt className="text-soft">{tr("{0} times your money", times)}</dt>
                <dd className="font-medium tabular-nums">
                  {wayOut < 0.05 ? tr("Gone at once") : percent(wayOut)}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <p className="text-sm text-mute">
        {tr("An estimate without fees. Your exchange shows the exact price before you confirm.")}
      </p>
    </section>
  );
}

/** How soon a trade with borrowed money ends. Nothing that is typed is sent. */
export function BorrowedTradingView() {
  const tr = useTr();
  const [own, setOwn] = useState("1,000");
  const [times, setTimes] = useState("10");
  const [reserve, setReserve] = useState("1");
  const [way, setWay] = useState("up");
  const trade: BorrowedTrade = {
    own: readNumber(own),
    times: readNumber(times),
    reserve: readNumber(reserve),
    isUp: way === "up",
  };
  return (
    <MarketPage
      path={BORROWED_TRADING}
      title={tr("Trading with borrowed money")}
      subtitle={tr("Also called leverage, margin or perpetual futures")}
      more={[
        { href: PRACTICE, label: tr("Practice with pretend money") },
        { href: ORDER_TYPES, label: tr("Which kind of order should I use?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section aria-label={tr("Your question")} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
            <NumberField
              label={tr("Your own money in the trade, in {0}", tr.currency.code)}
              text={own}
              isRight={own === "" || isAmount(trade.own)}
              onType={setOwn}
            />
            <NumberField
              label={tr("How many times your money you trade with, such as 10 for 10x")}
              text={times}
              isRight={times === "" || isTimes(trade.times)}
              onType={setTimes}
            />
            <NumberField
              label={tr("What the exchange wants left, in % (maintenance margin)")}
              text={reserve}
              isRight={reserve === "" || isReserve(trade.reserve)}
              onType={setReserve}
            />
          </section>
          <PickOne question="Which way do you bet?" options={WAYS} picked={way} onPick={setWay} />
        </div>
        {isAmount(trade.own) && isTimes(trade.times) && isReserve(trade.reserve) ? (
          <Answer trade={trade} />
        ) : (
          <p className={`${cardClass} p-6 text-soft`}>
            {tr("Enter the numbers, and the answer appears here.")}
          </p>
        )}
      </div>
      <Panel title={tr("What most people find out too late")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {BORROWED_NOTES.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
        <p className="mt-3">
          <OutsideLink href={CFTC_PAGE}>{tr("How {0} explains it", "CFTC")}</OutsideLink>
        </p>
        <p className="mt-1 text-sm text-mute">
          {tr("Checked on {0}. Things may have changed since.", tr.day(BORROWED_CHECKED))}
        </p>
      </Panel>
      <Panel title={tr("Safer ways")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          {BORROWED_SAFER.map((text) => (
            <li key={text}>{tr(text)}</li>
          ))}
        </ul>
      </Panel>
    </MarketPage>
  );
}
