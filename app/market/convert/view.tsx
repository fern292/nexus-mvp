"use client";

import { useQuery } from "@tanstack/react-query";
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
import type { Currency } from "@/lib/currency";
import { formatAmount, formatUsd } from "@/lib/format";
import { every } from "@/lib/in-use";
import { readNumber } from "@/lib/typed-number";
import { coinPath } from "@/lib/use-market";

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
  currency,
  typed,
  onType,
  onPickCoin,
  onPickCurrency,
}: {
  coin: MarketCoin;
  /** Of one coin, in that currency. */
  price: number;
  currency: Currency;
  typed: Typed;
  onType: (typed: Typed) => void;
  onPickCoin: () => void;
  onPickCurrency: (code: string) => void;
}) {
  const tr = useTr();
  const id = useId();
  const amount = readNumber(typed.text);
  const isWrong = typed.text.trim() !== "" && Number.isNaN(amount);
  const other = Number.isNaN(amount)
    ? ""
    : typed.isMoney
      ? coinText(amount / price)
      : moneyText(amount * price, currency.code);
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
            {tr("Amount in {0}", currency.code)}
          </label>
          <input {...field(true)} />
          <CurrencySelect
            label={tr("Currency")}
            value={currency.code}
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

/** What an amount of a coin is worth in someone's own money, and the other way round. */
export function ConvertView({ start }: { start: { coin: string; code: string } }) {
  const tr = useTr();
  const [{ coin: key, code }, setPair] = useState(start);
  // Kept here, so that it is still there after another coin has loaded.
  const [typed, setTyped] = useState<Typed>({ isMoney: false, text: "1" });
  const [isPicking, setPicking] = useState(false);
  const page = useQuery({
    queryKey: ["/api/market/coins", key],
    queryFn: () => api<{ data: CoinPage }>(`/api/market/coins/${encodeURIComponent(key)}`),
    refetchInterval: every(2 * 60_000),
  });
  const rates = useApi<{ data: Record<string, number> }>("/api/market/rates");
  const coin = page.data?.data.coin;
  const perUsd = rates.data?.data[code];
  const currency = perUsd ? { code, perUsd } : null;
  const error = page.error ?? rates.error;

  const choose = (next: { coin: string; code: string }) => {
    setPair(next);
    // So that it can be sent to someone, or opened again.
    window.history.replaceState(null, "", pairPath(next.coin, next.code));
  };

  const body = () => {
    if (!coin || !rates.data) return error ? null : <Skeleton className="h-96" />;
    const others = COMMON_CURRENCIES.filter((c) => c !== code);
    if (!currency || coin.price === null || !(coin.price > 0)) {
      return (
        <div className={`${cardClass} space-y-4 p-5 sm:p-6`}>
          <p>
            {currency
              ? tr("Nobody knows a price of {0} right now.", coin.name)
              : tr("There is no exchange rate for this currency just now. Try another one.")}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => setPicking(true)} className={linkClass}>
              {tr("Choose a coin")}
            </button>
            <CurrencySelect
              label={tr("Currency")}
              value={code}
              onChoose={(next) => choose({ coin: key, code: next })}
            />
          </div>
        </div>
      );
    }
    const usd = coin.price;
    const symbol = coin.symbol.toUpperCase();
    const money = (inCurrency: number) => formatUsd(inCurrency / currency.perUsd, currency);
    return (
      <>
        <section
          aria-label={tr("Crypto converter")}
          className={`${cardClass} space-y-4 p-5 sm:p-6`}
        >
          <Fields
            coin={coin}
            price={usd * currency.perUsd}
            currency={currency}
            typed={typed}
            onType={setTyped}
            onPickCoin={() => setPicking(true)}
            onPickCurrency={(next) => choose({ coin: key, code: next })}
          />
          <p className="flex flex-wrap items-baseline gap-x-2 text-lg">
            <span>{tr("1 {0} is {1}", symbol, formatUsd(usd, currency))}</span>
            <span className="text-[0.9375rem]">
              <Change percent={coin.change24h} />{" "}
              <span className="text-mute">{tr("in US dollars, in a day")}</span>
            </span>
          </p>
        </section>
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
              money(n),
              `${formatAmount(n / currency.perUsd / usd)} ${symbol}`,
            ])}
          />
        </div>
        <nav aria-label={tr("Other currencies")} className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={coinPath(coin)} className={linkClass}>
            {tr("More about {0}", coin.name)}
          </Link>
          {others.map((c) => (
            <Link key={c} href={pairPath(key, c)} prefetch={false} className={linkClass}>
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
        subtitle={tr("What a coin is worth in your money, and what your money buys")}
      >
        <ShareLink path={pairPath(key, code)} title={tr("Crypto converter")} />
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
              choose({ coin: picked.id ?? picked.contract, code });
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
