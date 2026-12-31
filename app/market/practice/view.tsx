"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { CoinChooser } from "@/components/CoinChooser";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type MarketCoin } from "@/lib/client-api";
import { every } from "@/lib/in-use";
import { gainPercent } from "@/lib/position";
import {
  addTrade,
  BITCOIN,
  MAX_TRADES,
  type Order,
  type Practice,
  type PracticeCoin,
  type PracticeTrade,
  START_USD,
  workOutPractice,
} from "@/lib/practice";
import { readNumber } from "@/lib/typed-number";
import { usePractice } from "@/lib/use-practice";

const PARTS = [25, 50, 100];
const SHOWN = 20;

type Trading = { kind: "BUY"; coin: MarketCoin | null } | { kind: "SELL"; coin: PracticeCoin };

/** How many dollars of a coin to buy or sell, at what it costs now. */
function TradeForm({
  kind,
  coin,
  price,
  most,
  onTrade,
}: {
  kind: "BUY" | "SELL";
  coin: Pick<PracticeTrade, "contract" | "id" | "symbol" | "name">;
  price: number;
  /** The most dollars there are to spend, or that these coins bring in. */
  most: number;
  onTrade: (order: Order) => void;
}) {
  const tr = useTr();
  const id = useId();
  const [text, setText] = useState("");
  /** The part that was pressed, as all of it is more exact than its amount in cents. */
  const [part, setPart] = useState<number | null>(null);
  const usd = part === null ? readNumber(text) : (most * part) / 100;
  // Cents are rounded, so all of it may look like a cent more than there is.
  const isTooMuch = usd > most + 0.01;
  const isRight = usd > 0 && !isTooMuch && most > 0;
  const { contract, symbol, name } = coin;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!isRight) return;
        const amount = Math.min(usd, most) / price;
        onTrade({ kind, contract, id: coin.id, symbol, name, amount, price });
      }}
      className="space-y-5"
    >
      <p className="flex items-center gap-3">
        <TokenMark contract={contract} coinId={coin.id} />
        <span>
          <span className="block font-medium">{name}</span>
          <span className="block text-sm tabular-nums text-mute">
            {tr("{0} each", tr.dollars(price))}
          </span>
        </span>
      </p>
      <div>
        <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium text-soft">
          {kind === "BUY"
            ? tr("How many dollars do you want to spend?")
            : tr("How many dollars' worth do you want to sell?")}
        </label>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          required
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPart(null);
          }}
          aria-describedby={`${id}-note`}
          className={inputClass}
        />
        <p id={`${id}-note`} className={`mt-1 text-sm ${isTooMuch ? "text-loss" : "text-mute"}`}>
          {isTooMuch
            ? tr("That is more than you have. The most is {0}.", tr.dollars(most))
            : isRight
              ? tr("That is {0} {1}.", tr.amount(usd / price), symbol)
              : tr("You have {0} for this.", tr.dollars(most))}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PARTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPart(p);
                setText(((most * p) / 100).toFixed(2));
              }}
              className={secondaryButton}
            >
              {p === 100 ? tr("All") : `${p}%`}
            </button>
          ))}
        </div>
      </div>
      <button type="submit" disabled={!isRight} className={primaryButton}>
        {kind === "BUY" ? tr("Buy with pretend money") : tr("Sell for pretend money")}
      </button>
    </form>
  );
}

function Coins({ coins, onSell }: { coins: PracticeCoin[]; onSell: (c: PracticeCoin) => void }) {
  const tr = useTr();
  return (
    <Panel title={tr("Your practice coins")}>
      {coins.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">
          {tr("You have no practice coins now. Buy one to see how it does.")}
        </p>
      ) : (
        <ul>
          {coins.map((coin) => {
            const percent = gainPercent(coin.valueUsd, coin.costUsd);
            return (
              <li
                key={coin.contract}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
              >
                <TokenMark contract={coin.contract} coinId={coin.id} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{coin.name}</p>
                  <p className="text-sm tabular-nums text-mute">
                    {tr.amount(coin.amount)} {coin.symbol}
                    {coin.isOldPrice && <> · {tr("at its last known price")}</>}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-medium">{tr.dollars(coin.valueUsd)}</p>
                  <p className="text-sm">
                    <Change percent={percent} />
                  </p>
                </div>
                <button
                  onClick={() => onSell(coin)}
                  disabled={coin.isOldPrice}
                  aria-label={tr("Sell {0}", coin.name)}
                  className={secondaryButton}
                >
                  {tr("Sell")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function Trades({ trades }: { trades: PracticeTrade[] }) {
  const tr = useTr();
  if (trades.length === 0) return null;
  const latest = trades.toReversed().slice(0, SHOWN);
  return (
    <Panel title={tr("What you did")}>
      <ul>
        {latest.map((t, i) => (
          <li
            key={trades.length - i}
            className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-[0.9375rem] first:border-t-0"
          >
            <span>
              {tr(
                "{0} {1} {2} for {3}",
                t.kind === "BUY" ? tr("Bought") : tr("Sold"),
                tr.amount(t.amount),
                t.symbol,
                tr.dollars(t.amount * t.price)
              )}
            </span>
            <span className="shrink-0 text-sm text-mute">{tr.ago(new Date(t.at))}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Buying and selling with pretend money at real prices, for whoever wants to try it first. */
export function PracticeView() {
  const tr = useTr();
  const [kept, keep] = usePractice();
  const [trading, setTrading] = useState<Trading | null>(null);
  const [isStartingOver, setIsStartingOver] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["/api/market"],
    queryFn: () => api<{ data: MarketCoin[] }>("/api/market"),
    refetchInterval: every(2 * 60_000),
  });
  const market = new Map(data?.data.map((coin) => [coin.contract, coin]));
  const priceOf = (contract: string) => market.get(contract)?.price ?? null;
  const practice: Practice = kept ?? { startedAt: 0, bitcoin: null, trades: [] };
  const { cash, coins, totalUsd, bitcoinUsd } = workOutPractice(practice, priceOf);
  const hasBegun = practice.trades.length > 0;
  const isFull = practice.trades.length >= MAX_TRADES;

  const trade = (order: Order) => {
    keep(addTrade(kept, order, priceOf(BITCOIN)));
    setTrading(null);
  };
  const price = trading?.coin
    ? (priceOf(trading.coin.contract) ?? (trading.kind === "BUY" ? trading.coin.price : null))
    : null;

  return (
    <div className="space-y-6">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("Practice with pretend money")}
        subtitle={tr(
          "Real prices, pretend dollars. Nothing here is ever bought, and you can't lose anything."
        )}
      />
      {error && !data && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      <section aria-label={tr("Your practice total")} className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="font-medium text-soft">{tr("Your practice total")}</h2>
        <p className="text-4xl font-medium tabular-nums">{tr.dollars(totalUsd)}</p>
        {hasBegun ? (
          <>
            <p className="mt-1 text-[0.9375rem]">
              <Change
                percent={gainPercent(totalUsd, START_USD)}
                text={tr.dollarGain(totalUsd - START_USD)}
              />{" "}
              <span className="text-mute">
                {tr(
                  "since you started with {0}, {1}",
                  tr.dollars(START_USD),
                  tr.ago(new Date(practice.startedAt))
                )}
              </span>
            </p>
            {bitcoinUsd !== null && (
              <p className="mt-1 text-[0.9375rem] text-mute">
                {tr("All of it in Bitcoin would be {0} now.", tr.dollars(bitcoinUsd))}
              </p>
            )}
          </>
        ) : (
          <p className="mt-1 max-w-prose text-[0.9375rem] text-mute">
            {tr(
              "Everyone starts with {0} of pretend money. Pick a coin, buy some, and come back in a few days to see what it did.",
              tr.dollars(START_USD)
            )}
          </p>
        )}
        <p className="mt-3 border-t border-line pt-3 text-[0.9375rem] tabular-nums">
          {tr("{0} left to spend", tr.dollars(cash))}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            onClick={() => setTrading({ kind: "BUY", coin: null })}
            disabled={cash <= 0 || isFull}
            className={primaryButton}
          >
            <Icon name="plus" className="h-5 w-5" />
            {tr("Buy a coin")}
          </button>
          {hasBegun && (
            <button onClick={() => setIsStartingOver(true)} className={secondaryButton}>
              {tr("Start over")}
            </button>
          )}
        </div>
        {isFull && (
          <p className="mt-3 text-[0.9375rem] text-warn">
            {tr("That is as many trades as fit here. Start over to go on.")}
          </p>
        )}
      </section>
      {hasBegun && (
        <Coins coins={coins} onSell={(coin) => !isFull && setTrading({ kind: "SELL", coin })} />
      )}
      <Trades trades={practice.trades} />
      <Panel title={tr("What is different with real money")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Exchanges take a fee for each trade, often between 0.1% and 1.5%. Here there is none, so trading a lot looks better than it is."
            )}
          </li>
          <li>
            {tr(
              "Selling at a gain is taxed in most countries, and with real money a fall feels very different."
            )}
          </li>
          <li>
            {tr("Good luck in practice doesn't mean the same will happen with your savings.")}
          </li>
          <li>
            {tr(
              "This is only kept in this browser, apart from your real coins. On another device you start fresh."
            )}
          </li>
        </ul>
        <Link
          href="/guides/learn-crypto"
          className={`${linkClass} mt-3 inline-block py-1 text-[0.9375rem]`}
        >
          {tr("Learn crypto in 10 minutes")}
        </Link>
      </Panel>
      {trading && (
        <Dialog
          title={
            trading.kind === "SELL"
              ? tr("Sell {0}", trading.coin.name)
              : trading.coin
                ? tr("Buy {0}", trading.coin.name)
                : tr("Which coin do you want to buy?")
          }
          onClose={() => setTrading(null)}
        >
          {!trading.coin ? (
            <CoinChooser onPick={(coin) => setTrading({ kind: "BUY", coin })} />
          ) : price === null ? (
            <Notice tone="error">
              {tr("There is no price for this coin just now. Try again in a minute.")}
            </Notice>
          ) : (
            <TradeForm
              kind={trading.kind}
              coin={trading.coin}
              price={price}
              most={trading.kind === "BUY" ? cash : trading.coin.amount * price}
              onTrade={trade}
            />
          )}
        </Dialog>
      )}
      {isStartingOver && (
        <Dialog title={tr("Start over?")} onClose={() => setIsStartingOver(false)}>
          <p className="mb-5 text-[0.9375rem] text-soft">
            {tr(
              "Your practice coins and trades go away, and you get {0} of pretend money again. Your real coins stay as they are.",
              tr.dollars(START_USD)
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                keep(null);
                setIsStartingOver(false);
              }}
              className={primaryButton}
            >
              {tr("Start over")}
            </button>
            <button onClick={() => setIsStartingOver(false)} className={secondaryButton}>
              {tr("Cancel")}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
