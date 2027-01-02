"use client";

import { useTr } from "@/components/Language";
import { useQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import { BuyBackNote } from "@/components/BuyBackNote";
import { Select } from "@/components/PortfolioPicker";
import { inputClass, linkClass } from "@/components/ui";
import { api } from "@/lib/client-api";
import { DOLLARS } from "@/lib/currency";
import { formatUsd } from "@/lib/format";
import type { Purchase } from "@/lib/position";
import { type SpentAs, tradeVerb } from "@/lib/spent";
import { readNumber } from "@/lib/typed-number";

/** Today where the visitor is, as 2026-03-14. */
function today() {
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Cents are enough from a dollar up. Below that, four digits that say something. */
const round = (total: number) =>
  total >= 1 ? total.toFixed(2) : String(Number(total.toPrecision(4)));

/** What was paid, and in which currency: the one someone reads amounts in, or dollars. */
export function usePayment(purchase?: Purchase) {
  const own = useTr().currency.code;
  const [paid, setPaid] = useState(purchase ? String(purchase.paid ?? purchase.paidUsd) : "");
  const [currency, setCurrency] = useState(purchase ? (purchase.currency ?? DOLLARS.code) : own);
  const choices = [...new Set([own, currency, DOLLARS.code])];
  return { paid, setPaid, currency, setCurrency, choices, typed: { paid, currency } };
}

/** When coins were bought or sold and for how much, with that day's price as a suggestion. */
export function PurchaseFields({
  symbol,
  contract,
  coinKey,
  replaces,
  amount,
  day,
  payment,
  onDay,
  isSale = false,
  isReward = false,
  spentAs = null,
  isOptional = false,
}: {
  symbol: string;
  contract: string;
  /** What the price of a day is asked by: CoinGecko's name for the coin, or its contract. */
  coinKey: string;
  /** The purchase or sale being changed, if any. */
  replaces?: string;
  amount: string;
  day: string;
  /** From usePayment. */
  payment: ReturnType<typeof usePayment>;
  onDay: (day: string) => void;
  isSale?: boolean;
  /** Nothing was paid, but what they were worth counts. */
  isReward?: boolean;
  /** For a sale that brought in no money. What they were worth counts here too. */
  spentAs?: SpentAs | null;
  /** Both can be left out, but not one of them. */
  isOptional?: boolean;
}) {
  const tr = useTr();
  const id = useId();
  const { paid, setPaid, currency, setCurrency, choices } = payment;
  const isWorth = isReward || spentAs !== null;
  const isDollars = currency === DOLLARS.code;
  const path = `/api/market/coins/${encodeURIComponent(coinKey)}/price?day=${day}${isDollars ? "" : `&currency=${currency}`}`;
  const price = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: { usd: number | null; perUsd?: number | null } }>(path),
    enabled: /^20\d\d-\d\d-\d\d$/.test(day) && day <= today(),
    staleTime: Infinity,
  });
  const usd = price.data?.data.usd ?? null;
  // How much of the currency a dollar was that day.
  const perUsd = isDollars ? 1 : (price.data?.data.perUsd ?? null);
  const inIt = { code: currency, perUsd: perUsd ?? 1 };
  const count = readNumber(amount);
  const paidUsd = perUsd === null ? NaN : readNumber(paid) / perUsd;
  const total = usd !== null && perUsd !== null && count > 0 ? usd * count : null;
  const isNeeded = !isOptional || day !== "" || paid !== "";
  const label = "mb-2 block text-[0.9375rem] font-medium text-soft";
  const note = isOptional && <span className="font-normal text-mute"> {tr("(optional)")}</span>;

  return (
    <>
      <div>
        <label htmlFor={`${id}-day`} className={label}>
          {tr("When did you {0} it?", tr(tradeVerb({ isSale, isReward, spentAs })))}
          {note}
        </label>
        <input
          id={`${id}-day`}
          type="date"
          required={isNeeded}
          min="2009-01-03"
          max={today()}
          value={day}
          onChange={(e) => onDay(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-paid`} className={label}>
          {isWorth
            ? choices.length > 1
              ? tr("What was it worth that day?")
              : tr("What was it worth that day, in dollars?")
            : tr(
                choices.length > 1
                  ? "What did you {0} in total?"
                  : "What did you {0} in total, in dollars?",
                isSale ? tr("get for it") : tr("pay")
              )}
          {note}
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-paid`}
            placeholder={isSale || isWorth ? tr("Like 250") : tr("Like 250, or 0 if it was free")}
            inputMode="decimal"
            autoComplete="off"
            required={isNeeded}
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            className={`${inputClass} min-w-0 flex-1`}
          />
          {choices.length > 1 && (
            <Select
              aria-label={tr("Currency")}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="shrink-0"
            >
              {choices.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </Select>
          )}
        </div>
        {price.data && perUsd === null && (
          <p className="mt-2 text-sm text-warn">
            {tr("There is no exchange rate for that day. Enter it in US dollars.")}
          </p>
        )}
        {!isDollars && paidUsd > 0 && (
          <p className="mt-2 text-sm text-mute">
            {tr("That was {0} at the rate of that day.", formatUsd(paidUsd))}
          </p>
        )}
        {total !== null && usd !== null && (
          <p className="mt-2 text-sm text-mute">
            {tr("{0} was about {1} that day.", symbol, formatUsd(usd, inIt))}{" "}
            <button
              type="button"
              onClick={() => setPaid(round(total * inIt.perUsd))}
              className={linkClass}
            >
              {tr("Use {0}", formatUsd(total, inIt))}
            </button>
          </p>
        )}
        {price.data && usd === null && (
          <p className="mt-2 text-sm text-mute">{tr("Nobody recorded its price that day.")}</p>
        )}
      </div>
      {day !== "" &&
        day <= today() &&
        count > 0 &&
        paidUsd > 0 &&
        !isReward &&
        spentAs !== "gift" && (
          <BuyBackNote
            contract={contract}
            trade={{ kind: isSale ? "SELL" : "BUY", boughtOn: day, amount: count, paidUsd }}
            replaces={replaces}
          />
        )}
    </>
  );
}
