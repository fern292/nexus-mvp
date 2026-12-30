"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { CoinChooser } from "@/components/CoinChooser";
import { CurrencySelect } from "@/components/CurrencyChoice";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  Skeleton,
} from "@/components/ui";
import { api, type CoinPage, errorMessage, type MarketCoin, useApi } from "@/lib/client-api";
import {
  COIN_AMOUNTS,
  coinText,
  COMMON_CURRENCIES,
  moneyAmounts,
  moneyText,
  pairPath,
} from "@/lib/convert";
import { formatAmount, formatUsd } from "@/lib/format";
import { FIRST_DAY, isPastDay } from "@/lib/had-bought";
import { every } from "@/lib/in-use";
import type { DayPrice } from "@/lib/past-price";
import { readNumber } from "@/lib/typed-number";
import { coinPath } from "@/lib/use-market";
import { dayPriceKey } from "./day-price-key";

function Table({ title, rows }: { title: string; rows: Array<[string, string]> }) {
  return (
    <Panel title={title}>
      <table aria-label={title} className="-my-2 w-full text-[0.9375rem] tabular-nums">
        <tbody>
          {rows.map(([from, to]) => (
            <tr key={from} className="border-t border-line first:border-0">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal text-soft">
                {from}
              </th>
              <td className="break-words py-2.5 text-right font-medium">{to}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

/** What someone typed last, and in which of the two fields. */
interface Typed {
  isMoney: boolean;
  text: string;
}

/** The two amounts. Whichever was typed last stays, and the other one follows the price. */
function Fields({
  coin,
  price,
  code,
  typed,
  onType,
  onPickCoin,
  onPickCurrency,
}: {
  coin: MarketCoin;
  /** Of one coin, in that currency. Null while it isn't known. */
  price: number | null;
  code: string;
  typed: Typed;
  onType: (typed: Typed) => void;
  onPickCoin: () => void;
  onPickCurrency: (code: string) => void;
}) {
  const tr = useTr();
  const id = useId();
  const amount = readNumber(typed.text);
  const isWrong = typed.text.trim() !== "" && Number.isNaN(amount);
  const other =
    Number.isNaN(amount) || price === null
      ? ""
      : typed.isMoney
        ? coinText(amount / price)
        : moneyText(amount * price, code);
  const field = (isMoney: boolean) => ({
    id: `${id}-${isMoney}`,
    inputMode: "decimal" as const,
    autoComplete: "off",
    maxLength: 30,
    value: typed.isMoney === isMoney ? typed.text : other,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onType({ isMoney, text: e.target.value }),
    "aria-invalid": isWrong && typed.isMoney === isMoney,
    className: `${inputClass} text-xl font-medium tabular-nums`,
  });
  return (
    <div className="space-y-3">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2.5">
          <label htmlFor={`${id}-false`} className="block text-[0.9375rem] text-mute">
            {tr("Amount of {0}", coin.name)}
          </label>
          <input {...field(false)} />
          <button
            onClick={onPickCoin}
            className="flex w-full items-center gap-3 rounded-xl border border-edge bg-ground px-3 py-2 text-left hover:bg-raised"
          >
            <TokenMark contract={coin.contract} coinId={coin.id} />
            <span className="min-w-0 flex-1 truncate font-medium">{coin.name}</span>
            <span className="text-[0.9375rem] font-medium text-accent">{tr("Change")}</span>
          </button>
        </div>
        <div className="space-y-2.5">
          <label htmlFor={`${id}-true`} className="block text-[0.9375rem] text-mute">
            {tr("Amount in {0}", code)}
          </label>
          <input {...field(true)} />
          <CurrencySelect
            label={tr("Currency")}
            value={code}
            onChoose={onPickCurrency}
            className="min-h-[3.25rem] w-full"
          />
        </div>
      </div>
      <p role="status" className="text-[0.9375rem] text-loss">
        {isWrong && tr("Type a number, such as 0.5.")}
      </p>
    </div>
  );
}

/** Today, or a day in the past to use the price of. */
function DayField({
  day,
  today,
  onPick,
}: {
  day: string | null;
  today: string;
  onPick: (day: string | null) => void;
}) {
  const tr = useTr();
  const id = useId();
  const [text, setText] = useState(day ?? today);
  const isWrong = !isPastDay(text, today);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
        <div>
          <label htmlFor={id} className="mb-2 block text-[0.9375rem] text-mute">
            {tr("At the price of")}
          </label>
          <input
            id={id}
            type="date"
            min={FIRST_DAY}
            max={today}
            value={text}
            aria-invalid={isWrong}
            onChange={(e) => {
              setText(e.target.value);
              // While it is being typed, it is a day in the year 2 or 20 for a moment.
              if (isPastDay(e.target.value, today)) {
                onPick(e.target.value === today ? null : e.target.value);
              }
            }}
            className={inputClass}
          />
        </div>
        {(day || isWrong) && (
          <button
            onClick={() => {
              setText(today);
              onPick(null);
            }}
            className={`${linkClass} py-2.5 text-[0.9375rem]`}
          >
            {tr("Back to today")}
          </button>
        )}
      </div>
      <p role="status" className="text-[0.9375rem] text-loss">
        {isWrong && tr("Choose a day between {0} and today.", tr.day(FIRST_DAY))}
      </p>
    </div>
  );
}

interface Pair {
  coin: string;
  code: string;
  /** Null for today. */
  day: string | null;
}

/** What an amount of a coin is worth in someone's own money, and the other way round. */
export function ConvertView({ start, today }: { start: Pair; today: string }) {
  const tr = useTr();
  const [{ coin: key, code, day }, setPair] = useState(start);
  // Kept here, so that it is still there after another coin has loaded.
  const [typed, setTyped] = useState<Typed>({ isMoney: false, text: "1" });
  const [isPicking, setPicking] = useState(false);
  const page = useQuery({
    queryKey: ["/api/market/coins", key],
    queryFn: () => api<{ data: CoinPage }>(`/api/market/coins/${encodeURIComponent(key)}`),
    refetchInterval: every(2 * 60_000),
  });
  const rates = useApi<{ data: Record<string, number> }>("/api/market/rates");
  const pastPath = dayPriceKey(key, code, day ?? today);
  const past = useQuery({
    queryKey: [pastPath],
    queryFn: () => api<{ data: DayPrice }>(pastPath),
    enabled: day !== null,
    placeholderData: keepPreviousData,
    // What it cost back then doesn't change anymore.
    staleTime: 60 * 60_000,
  });
  const isPastKnown = past.data && !past.isPlaceholderData;
  const coin = page.data?.data.coin;
  const perUsdNow = rates.data?.data[code];
  // Of that day, or of now.
  const quote = day
    ? isPastKnown
      ? past.data.data
      : null
    : { usd: coin?.price ?? null, perUsd: perUsdNow ?? null, bank: null };
  const currency = quote?.perUsd ? { code, perUsd: quote.perUsd } : null;
  const usd = quote?.usd && quote.usd > 0 ? quote.usd : null;
  const error = page.error ?? rates.error ?? (day && !isPastKnown ? past.error : null);

  const choose = (change: Partial<Pair>) => {
    const next = { coin: key, code, day, ...change };
    setPair(next);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", pairPath(next.coin, next.code, next.day));
  };

  /** What is missing, once it is clear that something is. */
  const missing = () => {
    if (!coin || !quote) return null;
    if (!currency) {
      return day
        ? tr("There is no exchange rate for that day in this currency. Try US dollars.")
        : tr("There is no exchange rate for this currency just now. Try another one.");
    }
    if (usd !== null) return null;
    return day
      ? tr("Nobody recorded a price of {0} on {1}.", coin.name, tr.day(day))
      : tr("Nobody knows a price of {0} right now.", coin.name);
  };

  const body = () => {
    if (!coin || !rates.data) return error ? null : <Skeleton className="h-96" />;
    const others = COMMON_CURRENCIES.filter((c) => c !== code);
    const symbol = coin.symbol.toUpperCase();
    const isKnown = usd !== null && currency !== null;
    const problem = missing();
    return (
      <>
        <section
          aria-label={tr("Crypto converter")}
          className={`${cardClass} space-y-4 p-5 sm:p-6`}
        >
          <Fields
            coin={coin}
            price={isKnown ? usd * currency.perUsd : null}
            code={code}
            typed={typed}
            onType={setTyped}
            onPickCoin={() => setPicking(true)}
            onPickCurrency={(next) => choose({ code: next })}
          />
          <DayField day={day} today={today} onPick={(next) => choose({ day: next })} />
          {problem && <Notice tone="warning">{problem}</Notice>}
          {isKnown &&
            (day ? (
              <div>
                <p className="text-lg">
                  {tr("1 {0} was {1} on {2}", symbol, formatUsd(usd, currency), tr.day(day))}
                </p>
                <p className="text-[0.9375rem] text-mute">
                  {quote?.bank
                    ? tr(
                        "The price around noon, universal time, at that day's rate of this central bank: {0}.",
                        quote.bank
                      )
                    : tr("The price around noon, universal time.")}
                </p>
              </div>
            ) : (
              <p className="flex flex-wrap items-baseline gap-x-2 text-lg">
                <span>{tr("1 {0} is {1}", symbol, formatUsd(usd, currency))}</span>
                <span className="text-[0.9375rem]">
                  <Change percent={coin.change24h} />{" "}
                  <span className="text-mute">{tr("in US dollars, in a day")}</span>
                </span>
              </p>
            ))}
        </section>
        {isKnown && (
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Table
              title={tr("{0} to {1}", symbol, code)}
              rows={COIN_AMOUNTS.map((n) => [
                `${formatAmount(n)} ${symbol}`,
                formatUsd(n * usd, currency),
              ])}
            />
            <Table
              title={tr("{0} to {1}", code, symbol)}
              rows={moneyAmounts(currency).map((n) => [
                formatUsd(n / currency.perUsd, currency),
                `${formatAmount(n / currency.perUsd / usd)} ${symbol}`,
              ])}
            />
          </div>
        )}
        <nav aria-label={tr("Other currencies")} className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={coinPath(coin)} className={linkClass}>
            {tr("More about {0}", coin.name)}
          </Link>
          {others.map((c) => (
            <Link key={c} href={pairPath(key, c, day)} prefetch={false} className={linkClass}>
              {tr("{0} to {1}", symbol, c)}
            </Link>
          ))}
        </nav>
        <p className="text-[0.9375rem] text-mute">
          {tr(
            "Prices are an average of many exchanges, and currency rates are renewed every hour. An exchange or a card adds its own fee, so what you get or pay will differ a little."
          )}
        </p>
      </>
    );
  };

  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={coin ? tr("{0} to {1}", coin.name, code) : tr("Crypto converter")}
        subtitle={
          day
            ? tr("At the price of {0}", tr.day(day))
            : tr("What a coin is worth in your money, and what your money buys")
        }
      >
        <ShareLink path={pairPath(key, code, day)} title={tr("Crypto converter")} />
      </PageHeader>
      {error && !(coin && rates.data) && (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      )}
      {body()}
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <CoinChooser
            except={coin?.contract}
            onPick={(picked) => {
              setPicking(false);
              choose({ coin: picked.id ?? picked.contract });
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
