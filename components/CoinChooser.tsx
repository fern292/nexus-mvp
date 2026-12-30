"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { inputClass, Notice, Skeleton } from "@/components/ui";
import { api, errorMessage, type MarketCoin } from "@/lib/client-api";
import { searchCoins } from "@/lib/market-sort";
import { useMarketPicks } from "@/lib/use-market";

const MAX_FOUND = 8;

/** One coin of Market Watch, including those someone added there. */
export function CoinChooser({
  except,
  onPick,
}: {
  except?: string | string[];
  onPick: (coin: MarketCoin) => void;
}) {
  const tr = useTr();
  const [query, setQuery] = useState("");
  const { byContract } = useMarketPicks();
  const market = useQuery({
    queryKey: ["/api/market"],
    queryFn: () => api<{ data: MarketCoin[] }>("/api/market"),
    staleTime: 2 * 60_000,
  });
  const found = useMemo(() => {
    const added = [...byContract.values()].flatMap((p) => p.coin ?? []);
    const left = new Set([except].flat());
    const others = [...(market.data?.data ?? []), ...added].filter((c) => !left.has(c.contract));
    return searchCoins(others, query).slice(0, MAX_FOUND);
  }, [market.data, byContract, except, query]);
  return (
    <div className="space-y-3">
      <input
        type="search"
        aria-label={tr("Find a coin")}
        placeholder={tr("Name, symbol or contract")}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={inputClass}
      />
      {market.error && !market.data ? (
        <Notice tone="error">{tr.any(errorMessage(market.error))}</Notice>
      ) : !market.data ? (
        <Skeleton className="h-64" />
      ) : found.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">
          {tr("No coin by that name. You can add it in Market Watch by its contract address.")}
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {found.map((coin) => (
            <li key={coin.contract}>
              <button
                onClick={() => onPick(coin)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-raised"
              >
                <TokenMark contract={coin.contract} coinId={coin.id} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{coin.name}</span>
                  <span className="block truncate text-sm text-mute">{coin.symbol}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
