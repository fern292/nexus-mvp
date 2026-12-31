"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import type { Tr } from "@/lib/language";
import {
  type Machine,
  MACHINES,
  MACHINES_CHECKED,
  MINING,
  type MiningNow,
  POOL_PERCENT,
  USUAL_POWER_USD,
  workOut,
} from "@/lib/mining";
import { readNumber } from "@/lib/typed-number";

const MONTH_DAYS = 365 / 12;

/** A price in someone's own currency, ready to be changed. */
const toText = (usd: number | null, perUsd: number, digits: number) =>
  usd === null ? "" : String(Number((usd * perUsd).toFixed(digits)));

const coins = (amount: number) =>
  `${amount.toLocaleString("en-US", { maximumSignificantDigits: 3, maximumFractionDigits: 8 })} BTC`;

function sayWait(days: number, tr: Tr) {
  if (days < 60) return tr("{0} days", Math.ceil(days));
  if (days < 730) return tr("{0} months", Math.round(days / MONTH_DAYS));
  if (days > 36_500) return tr("More than {0} years", 100);
  return tr("About {0} years", Math.round(days / 365));
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-2.5">
      <dt className="text-mute">{label}</dt>
      <dd className="whitespace-nowrap text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function Answer({
  machine,
  now,
  powerUsd,
  machineUsd,
}: {
  machine: Machine;
  now: MiningNow;
  powerUsd: number;
  machineUsd: number | null;
}) {
  const tr = useTr();
  const answer = workOut(machine, now, powerUsd, machineUsd);
  const isGain = answer.profitPerDay > 0;
  const aMonth = Math.abs(answer.profitPerDay) * MONTH_DAYS;
  return (
    <>
      <section aria-label={tr("The answer")} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
        <h2 className={`text-3xl font-semibold ${isGain ? "text-gain" : "text-loss"}`}>
          {isGain
            ? tr("You'd make about {0} a month", tr.price(aMonth))
            : tr("You'd lose about {0} a month", tr.price(aMonth))}
        </h2>
        <p className="max-w-prose text-soft">
          {answer.daysToPay !== null
            ? tr(
                "The machine would be paid for after: {0}. That is if nothing changed, though it always does.",
                sayWait(answer.daysToPay, tr)
              )
            : !isGain
              ? tr(
                  "The electricity costs more than the bitcoins are worth, so the machine never pays for itself."
                )
              : tr("Type what the machine costs to see how long it takes to pay for itself.")}
        </p>
      </section>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">{tr("How that adds up")}</h2>
        <dl className="mt-3 text-[0.9375rem]">
          <Row label={tr("Mined each day")}>
            {tr.price(answer.earnedPerDay)}
            <span className="block text-sm font-normal text-mute">{coins(answer.coinsPerDay)}</span>
          </Row>
          <Row label={tr("Electricity each day")}>{tr.price(answer.powerPerDay)}</Row>
          <Row label={tr("Electricity may cost at most, per kWh")}>
            {tr.price(answer.mostForPower)}
          </Row>
          {answer.coinsInstead !== null && (
            <>
              <Row label={tr("Mined in a year")}>{coins(answer.coinsPerDay * 365)}</Row>
              <Row label={tr("Bitcoins you could buy for the price of the machine")}>
                {coins(answer.coinsInstead)}
              </Row>
            </>
          )}
        </dl>
      </section>
    </>
  );
}

/** The questions, with prices in someone's own currency. */
function Questions({ now }: { now: MiningNow }) {
  const tr = useTr();
  const id = useId();
  const { code, perUsd } = tr.currency;
  const [machine, setMachine] = useState(MACHINES[0]);
  const [power, setPower] = useState(toText(USUAL_POWER_USD, perUsd, 3));
  const [cost, setCost] = useState(toText(machine.usd, perUsd, 0));
  const powerPrice = readNumber(power);
  const isPower = powerPrice >= 0;
  // It can be left empty, as not every machine has a price.
  const machinePrice = cost.trim() === "" ? null : readNumber(cost);
  const isCost = machinePrice === null || machinePrice > 0;
  return (
    <>
      <section aria-label={tr("Your machine")} className={`${cardClass} p-5 sm:p-6`}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={id} className={askLabel}>
              {tr("Machine")}
            </label>
            <Select
              id={id}
              className="w-full"
              value={machine.id}
              onChange={(e) => {
                const next = MACHINES.find((m) => m.id === e.target.value)!;
                setMachine(next);
                setCost(toText(next.usd, perUsd, 0));
              }}
            >
              {MACHINES.map(({ id: key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </Select>
          </div>
          <NumberField
            label={tr("Electricity per kWh, in {0}", code)}
            text={power}
            isRight={isPower}
            onType={setPower}
          />
          <NumberField
            label={tr("Price of the machine, in {0}", code)}
            text={cost}
            isRight={isCost}
            onType={setCost}
          />
        </div>
        <p className="mt-3 text-sm text-mute">
          {tr(
            "It uses {0} watts all day and night. The price per kWh is on your electricity bill.",
            machine.watts.toLocaleString("en-US")
          )}
        </p>
      </section>
      {isPower && isCost ? (
        <Answer
          machine={machine}
          now={now}
          powerUsd={powerPrice / perUsd}
          machineUsd={machinePrice === null ? null : machinePrice / perUsd}
        />
      ) : (
        <Notice tone="warning">{tr("Type a number in every field.")}</Notice>
      )}
    </>
  );
}

/** Whether a machine at home would make money. Nothing that is typed leaves the browser. */
export function MiningView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: MiningNow }>("/api/market/mining");
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Is it worth mining Bitcoin at home?")}
        subtitle={tr("What a machine earns today, less what its electricity costs")}
      >
        <ShareLink path={MINING} title={tr("Is it worth mining Bitcoin at home?")} />
      </PageHeader>
      {data ? (
        <Questions key={tr.currency.code} now={data.data} />
      ) : error ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : (
        <Skeleton className="h-72" />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
          <li>
            {tr(
              "The more machines there are in the world, the less each one earns. In most years that share shrank quickly, so a machine earns less every month."
            )}
          </li>
          <li>
            {tr(
              "In 2028 the new bitcoins in each block are cut in half, and so is what you'd earn."
            )}{" "}
            <Link href="/market/halving" className={linkClass}>
              {tr("When is the next Bitcoin halving?")}
            </Link>
          </li>
          <li>
            {tr(
              "The large machines are as loud as a vacuum cleaner, get as hot as a heater and need a strong circuit of their own. One with Hyd in its name also needs water cooling."
            )}
          </li>
          <li>
            {tr(
              "Be careful with websites that mine for you, called cloud mining. Many of them are scams."
            )}
          </li>
          <li>{tr("Bitcoins you mine are taxed as income in many countries.")}</li>
        </ul>
      </Panel>
      <p className="max-w-prose text-sm text-mute">
        {tr(
          "This goes by how hard mining is now and takes off {0}% for the group you mine in, called a pool. Fees that people pay for transactions add about one percent, which is left out.",
          POOL_PERCENT
        )}{" "}
        {tr("Prices of machines are from {0}.", tr.day(MACHINES_CHECKED))}
      </p>
    </div>
  );
}
