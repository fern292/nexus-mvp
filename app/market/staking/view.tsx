"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, MoneyFields } from "@/components/AskFields";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { ShareLink } from "@/components/ShareLink";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Skeleton,
} from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import type { Currency } from "@/lib/currency";
import { formatDay, formatGain, formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import { plainNumber } from "@/lib/profit";
import {
  afterYear,
  type AskedStaking,
  eatenBy,
  HIGH_RATE,
  isRate,
  isStakedCoin,
  PRICE_CHANGES,
  STAKED_COINS,
  type StakingAnswer,
  stakingPath,
} from "@/lib/staking";
import { COIN_PREFIX } from "@/lib/tokens";
import { readNumber } from "@/lib/typed-number";

const percentText = (value: number) => `${value.toFixed(value < 10 ? 2 : 1)}%`;
/** A rate for the field, without the many digits it came with. */
const shortRate = (rate: number) => plainNumber(Number(rate.toFixed(2)));

interface Stake {
  amount: number;
  rate: number;
  currency: Currency;
}

function Answer({ amount, rate, currency }: Stake) {
  const tr = useTr();
  const say = (value: number) => formatUsd(value, currency);
  const earned = afterYear(amount, rate, 0).profit;
  const facts = [
    [tr("A month, on average"), say(earned / 12)],
    [tr("Together after a year"), say(amount + earned)],
    [tr("A price drop that eats it all"), percentText(eatenBy(rate))],
  ];
  return (
    <section aria-label={tr("The answer")} className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="break-words text-2xl font-semibold">
          {tr("About {0} in a year", say(earned))}
        </h2>
        <p className="mt-1 text-[0.9375rem] text-mute">
          {tr(
            "If the price and the rate stay as they are. You are paid in the coin, not in money."
          )}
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
      {rate > HIGH_RATE && (
        <Notice tone="warning">
          {tr(
            "Large networks pay a few percent a year. A site that promises much more is often a scam."
          )}
        </Notice>
      )}
    </section>
  );
}

/** The price matters far more than the rewards, which is easy to forget. */
function WithThePrice({ amount, rate, currency }: Stake) {
  const tr = useTr();
  const id = useId();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("If the price changes in that year")}
      </h2>
      <table aria-labelledby={id} className="mt-3 w-full text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className="py-2 font-normal">{tr("The price")}</th>
            <th className="py-2 text-right font-normal">{tr("You would have")}</th>
            <th className="py-2 text-right font-normal">{tr("Gain or loss")}</th>
          </tr>
        </thead>
        <tbody>
          {PRICE_CHANGES.map((change) => {
            const { staked, profit } = afterYear(amount, rate, change);
            return (
              <tr key={change} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                  {change === 0 ? tr("Stays the same") : `${change > 0 ? "+" : ""}${change}%`}
                </th>
                <td className="py-2.5 text-right">{formatUsd(staked, currency)}</td>
                <td className="py-2.5 pl-3 text-right">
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

function Rates({ answer }: { answer: StakingAnswer }) {
  const tr = useTr();
  const id = useId();
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 id={id} className="text-lg font-medium">
        {tr("What staking earns now")}
      </h2>
      <p className="mt-1 text-[0.9375rem] text-mute">
        {tr(
          "In a year, going by the last 30 days, after what these services keep. Where there are several, it is the one in the middle."
        )}
      </p>
      <ul aria-labelledby={id} className="mt-3 divide-y divide-line">
        {answer.rates.map(({ coin, rate, low, high, services }) => {
          const { name, symbol } = STAKED_COINS.find((c) => c.id === coin)!;
          return (
            <li key={coin} className="flex items-center gap-3 py-3">
              <TokenMark contract={`${COIN_PREFIX}${coin}`} coinId={coin} className="h-8 w-8" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {name} {name !== symbol && <span className="text-mute">{symbol}</span>}
                </span>
                <span className="block text-sm text-mute">{services.join(", ")}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-medium">{percentText(rate)}</span>
                {services.length > 1 && (
                  <span className="block text-sm text-mute">
                    {tr("{0} to {1}", percentText(low), percentText(high))}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-mute">
        {tr(
          "Rates by DefiLlama, read on {0}. This is no advice to use any of these services.",
          formatDay(new Date(answer.at).toISOString().slice(0, 10), tr.locale)
        )}
      </p>
    </section>
  );
}

/** What staking a coin could earn. Nothing that is typed here leaves the browser. */
export function StakingView({ start }: { start: AskedStaking }) {
  const tr = useTr();
  const ids = { coin: useId(), rate: useId() };
  const { data, error } = useApi<{ data: StakingAnswer }>("/api/market/staking");
  const answer = data?.data;
  const [code, setCode] = useState(start.code);
  const [amountText, setAmountText] = useState(plainNumber(start.amount));
  const [coin, setCoin] = useState(start.coin);
  // Null as long as nobody typed one, so that it follows the coin.
  const [typedRate, setTypedRate] = useState(start.rate === null ? null : plainNumber(start.rate));

  const usual = answer?.rates.find((r) => r.coin === coin)?.rate;
  const rateText = typedRate ?? (usual === undefined ? "" : shortRate(usual));
  const amount = readNumber(amountText);
  const rate = rateText.trim() ? readNumber(rateText.replace("%", "")) : NaN;
  const stake = isAmount(amount) && isRate(rate) && { amount, rate, currency: { code, perUsd: 1 } };
  const isWaiting = typedRate === null && coin !== null && !answer && !error;

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Staking calculator")}
        subtitle={tr("See what a coin could earn in a year, and what a price drop does to that")}
      >
        <ShareLink
          path={stakingPath({
            coin,
            code,
            amount: isAmount(amount) ? amount : start.amount,
            rate: typedRate !== null && isRate(rate) ? rate : null,
          })}
          title={tr("Staking calculator")}
        />
      </PageHeader>
      <section
        aria-label={tr("What you stake")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 sm:p-6`}
      >
        <div>
          <label htmlFor={ids.coin} className={askLabel}>
            {tr("Coin")}
          </label>
          <Select
            id={ids.coin}
            className="w-full"
            value={coin ?? ""}
            onChange={(e) => {
              setCoin(isStakedCoin(e.target.value) ? e.target.value : null);
              setTypedRate(null);
            }}
          >
            {STAKED_COINS.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            <option value="">{tr("Another coin")}</option>
          </Select>
        </div>
        <div>
          <label htmlFor={ids.rate} className={askLabel}>
            {tr("It earns, in % a year")}
          </label>
          <input
            id={ids.rate}
            inputMode="decimal"
            autoComplete="off"
            maxLength={12}
            value={rateText}
            placeholder={isWaiting ? "…" : undefined}
            aria-invalid={!isWaiting && !isRate(rate)}
            onChange={(e) => setTypedRate(e.target.value)}
            className={inputClass}
          />
        </div>
        <MoneyFields
          label={tr("You stake, in {0}", code)}
          code={code}
          text={amountText}
          onType={setAmountText}
          onAsk={(change) => change.code && setCode(change.code)}
        />
      </section>
      {stake ? (
        <>
          <Answer {...stake} />
          <WithThePrice {...stake} />
        </>
      ) : isWaiting ? (
        <Skeleton className="h-64" />
      ) : (
        <Notice tone="warning">
          {error && typedRate === null && coin !== null
            ? tr(errorMessage(error))
            : tr("Type an amount, and what the coin earns in a year, such as 3.")}
        </Notice>
      )}
      {answer && <Rates answer={answer} />}
      <section className={`${cardClass} space-y-2 p-5 text-[0.9375rem] text-soft sm:p-6`}>
        <h2 className="text-lg font-medium text-ink">{tr("Before you stake")}</h2>
        <p>
          {tr(
            "You often can't get staked coins back at once. It can take days or weeks, and the price can fall while you wait."
          )}
        </p>
        <p>
          {tr(
            "Whoever stakes for you can fail or be hacked, and rewards may be taxed. No honest service asks for your recovery phrase."
          )}
        </p>
        <Link href="/guides/what-is-staking" className={linkClass}>
          {tr("What is staking?")}
        </Link>
      </section>
    </div>
  );
}
