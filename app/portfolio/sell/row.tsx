"use client";

import Link from "next/link";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Change } from "@/components/ui";
import type { NamedCoin } from "@/lib/coin-names";
import { AGE_WORDS } from "@/lib/age-words";
import type { LotMethod } from "@/lib/tax-report";
import type { Outcome } from "@/lib/what-if";

/** What selling a part of one coin would do, split by how long it was kept. */
export function CoinRow({
  coin,
  outcome,
  currency = "USD",
  method = "first",
}: {
  coin: NamedCoin;
  outcome: Outcome;
  currency?: string;
  method?: LotMethod | "first";
}) {
  const tr = useTr();
  const { shortUsd, longUsd, unknownUsd, next } = outcome;
  const words = AGE_WORDS[method];
  const symbol = coin.symbol || coin.name;
  const known = shortUsd === null && longUsd === null ? null : (shortUsd ?? 0) + (longUsd ?? 0);
  const terms = [
    shortUsd !== null && tr(words.short, tr.dollarGain(shortUsd, currency)),
    longUsd !== null && tr(words.long, tr.dollarGain(longUsd, currency)),
    unknownUsd > 0 && tr("Cost unknown for {0}", tr.dollars(unknownUsd, currency)),
  ].filter(Boolean);
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {tr.amount(outcome.amount)} {symbol}
        </Link>
        <p className="text-sm text-mute">{terms.join(" · ")}</p>
        {next && (
          <p className="text-sm text-mute">
            {tr(words.next, tr.amount(next.amount), symbol, tr.day(next.day))}
          </p>
        )}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">{tr.dollars(outcome.receivedUsd, currency)}</p>
        <p className="text-sm">
          {known === null ? "—" : <Change percent={known} text={tr.dollarGain(known, currency)} />}
        </p>
      </div>
    </li>
  );
}
