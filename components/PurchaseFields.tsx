"use client";

import { useTr } from "@/components/Language";
import { useQuery } from "@tanstack/react-query";
import { useId } from "react";
import { BuyBackNote } from "@/components/BuyBackNote";
import { inputClass, linkClass } from "@/components/ui";
import { api } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";

/** Today where the visitor is, as 2026-03-14. */
function today() {
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Cents are enough from a dollar up. Below that, four digits that say something. */
const roundDollars = (usd: number) =>
  usd >= 1 ? usd.toFixed(2) : String(Number(usd.toPrecision(4)));

/** When coins were bought or sold and for how much, with that day's price as a suggestion. */
export function PurchaseFields({
  symbol,
  contract,
  coinKey,
  replaces,
  amount,
  day,
  paid,
  onDay,
  onPaid,
  isSale = false,
  isReward = false,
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
  paid: string;
  onDay: (day: string) => void;
  onPaid: (paid: string) => void;
  isSale?: boolean;
  /** Nothing was paid, but what they were worth counts. */
  isReward?: boolean;
  /** Both can be left out, but not one of them. */
  isOptional?: boolean;
}) {
  const tr = useTr();
  const id = useId();
  const path = `/api/market/coins/${encodeURIComponent(coinKey)}/price?day=${day}`;
  const price = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: { usd: number | null } }>(path),
    enabled: /^20\d\d-\d\d-\d\d$/.test(day) && day <= today(),
    staleTime: Infinity,
  });
  const usd = price.data?.data.usd ?? null;
  const count = Number(amount.replace(/,/g, ""));
  const paidUsd = Number(paid.replace(/[$,\s]/g, ""));
  const total = usd !== null && count > 0 ? usd * count : null;
  const isNeeded = !isOptional || day !== "" || paid !== "";
  const label = "mb-2 block text-[0.9375rem] font-medium text-soft";
  const note = isOptional && <span className="font-normal text-mute"> {tr("(optional)")}</span>;

  return (
    <>
      <div>
        <label htmlFor={`${id}-day`} className={label}>
          {tr(
            "When did you {0} it?{1}",
            isSale ? tr("sell") : isReward ? tr("get") : tr("buy"),
            note
          )}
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
          {isReward
            ? tr("What was it worth that day, in dollars?")
            : tr("What did you {0} in total, in dollars?", isSale ? tr("get for it") : tr("pay"))}
          {note}
        </label>
        <input
          id={`${id}-paid`}
          placeholder={isSale || isReward ? tr("Like 250") : tr("Like 250, or 0 if it was free")}
          inputMode="decimal"
          autoComplete="off"
          required={isNeeded}
          value={paid}
          onChange={(e) => onPaid(e.target.value)}
          className={inputClass}
        />
        {total !== null && usd !== null && (
          <p className="mt-2 text-sm text-mute">
            {tr("{0} was about {1} that day.", symbol, formatUsd(usd))}{" "}
            <button type="button" onClick={() => onPaid(roundDollars(total))} className={linkClass}>
              {tr("Use {0}", formatUsd(total))}
            </button>
          </p>
        )}
        {price.data && usd === null && (
          <p className="mt-2 text-sm text-mute">{tr("Nobody recorded its price that day.")}</p>
        )}
      </div>
      {day !== "" && day <= today() && count > 0 && paidUsd > 0 && !isReward && (
        <BuyBackNote
          contract={contract}
          trade={{ kind: isSale ? "SELL" : "BUY", boughtOn: day, amount: count, paidUsd }}
          replaces={replaces}
        />
      )}
    </>
  );
}
