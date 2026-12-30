"use client";

import Link from "next/link";
import { useState } from "react";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Change, Panel } from "@/components/ui";
import type { NamedCoin } from "@/lib/coin-names";

/** A coin that would sell at a loss, and how much of it to sell for the largest one. */
export interface LossRow {
  coin: NamedCoin;
  held: number;
  amount: number;
  received: number;
  /** More than zero. */
  loss: number;
  note?: string;
}

/** Where a part of the loss would go. */
export interface LossUse {
  label: string;
  amount: number;
  note: string;
}

function CoinRow({
  row,
  currency,
  isChosen,
  onToggle,
}: {
  row: LossRow;
  currency: string;
  isChosen: boolean;
  onToggle: () => void;
}) {
  const tr = useTr();
  const { coin, held, amount, received, loss, note } = row;
  const symbol = coin.symbol || coin.name;
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <label className="-m-2 cursor-pointer p-2">
        <input
          type="checkbox"
          aria-label={tr("Count {0}", coin.name)}
          checked={isChosen}
          onChange={onToggle}
          className="mt-1.5 h-5 w-5 accent-accent"
        />
      </label>
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {tr.amount(amount)} {symbol}
        </Link>
        <p className="text-sm text-mute">
          {amount < held * 0.999999
            ? tr("Of the {0} {1} you have", tr.amount(held), symbol)
            : tr("All you have")}
        </p>
        {note && <p className="text-sm text-mute">{note}</p>}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">
          <Change percent={-loss} text={tr.dollarGain(-loss, currency)} />
        </p>
        <p className="text-sm text-mute">{tr("You'd get {0}", tr.dollars(received, currency))}</p>
      </div>
    </li>
  );
}

/** The coins to sell, each of which can be left out, and what the loss of the others would do. */
export function LossSheet({
  rows,
  currency,
  uses,
}: {
  rows: LossRow[];
  currency: string;
  uses: (loss: number) => LossUse[];
}) {
  const tr = useTr();
  const [leftOut, setLeftOut] = useState<string[]>([]);
  if (rows.length === 0) {
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {tr("None of your coins would sell at a loss today, so there is nothing to use.")}
      </p>
    );
  }
  const sorted = [...rows].sort((a, b) => b.loss - a.loss);
  const loss = rows
    .filter(({ coin }) => !leftOut.includes(coin.contract))
    .reduce((sum, row) => sum + row.loss, 0);
  return (
    <>
      <div className={`${cardClass} p-5`}>
        <p className="font-medium text-soft">{tr("Loss you could take today")}</p>
        <p className="text-3xl font-medium tabular-nums">{tr.dollars(loss, currency)}</p>
        {uses(loss).length > 0 && (
          <dl className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
            {uses(loss).map(({ label, amount, note }) => (
              <div key={label}>
                <dt className="font-medium text-soft">{label}</dt>
                <dd>
                  <span className="block text-xl font-medium tabular-nums">
                    {tr.dollars(amount, currency)}
                  </span>
                  <span className="mt-1 block text-sm text-mute">{note}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <Panel title={tr("What you'd sell")}>
        <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
          {tr("Untick a coin you'd rather keep.")}
        </p>
        <ul>
          {sorted.map((row) => {
            const { contract } = row.coin;
            return (
              <CoinRow
                key={contract}
                row={row}
                currency={currency}
                isChosen={!leftOut.includes(contract)}
                onToggle={() =>
                  setLeftOut((old) =>
                    old.includes(contract) ? old.filter((c) => c !== contract) : [...old, contract]
                  )
                }
              />
            );
          })}
        </ul>
      </Panel>
    </>
  );
}
