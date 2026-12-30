"use client";

import Link from "next/link";
import { useState } from "react";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { MoveText } from "@/components/MoveText";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import {
  BIG_USD,
  famousOwner,
  FOLLOW_FROM,
  type LatestMove,
  MAX_LATEST,
  movesPath,
} from "@/lib/famous-list";

export function BigMovesView() {
  const tr = useTr();
  const [from, setFrom] = useState(BIG_USD);
  const { data, error } = useApi<{ data: LatestMove[] }>(movesPath(from));
  const moves = data?.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Latest big moves")}
        subtitle={tr("When famous wallets moved $1 million or more, the newest first")}
      >
        <Link href="/market/famous-wallets" className={linkClass}>
          {tr("All famous wallets")}
        </Link>
        <ShareLink
          path="/market/big-moves"
          title={tr("The latest big crypto moves by famous wallets")}
        />
      </PageHeader>
      <div role="group" aria-label={tr("How big")} className="flex flex-wrap gap-2">
        {FOLLOW_FROM.map((usd) => (
          <button
            key={usd}
            onClick={() => setFrom(usd)}
            aria-pressed={usd === from}
            className={`rounded-full px-4 py-2 text-[0.9375rem] font-medium ring-1 ring-inset ${
              usd === from
                ? "bg-raised text-ink ring-accent"
                : "text-mute ring-edge/60 hover:text-ink"
            }`}
          >
            {tr("From ${0} million", usd / 1e6)}
          </button>
        ))}
      </div>
      {error && !moves && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!moves && !error && <Skeleton className="h-96" />}
      {moves?.length === 0 && (
        <p className={`${cardClass} p-6 text-soft`}>
          {tr("No move this big seen yet. Folioheron looks about every 15 minutes.")}
        </p>
      )}
      {moves && moves.length > 0 && (
        <ul aria-label={tr("Latest big moves")} className={`${cardClass} divide-y divide-line`}>
          {moves.map((move) => (
            <li key={move.id}>
              <Link
                href={`/market/famous-wallets/${move.famousId}`}
                prefetch={false}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-raised sm:px-6"
              >
                <TokenMark contract={move.contract} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{famousOwner(move.famousId)?.name}</span>
                  <span className="block text-[0.9375rem] text-soft">
                    <MoveText move={move} />
                  </span>
                </span>
                <span suppressHydrationWarning className="text-right text-sm text-mute">
                  {tr.ago(move.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {moves?.length === MAX_LATEST && (
        <p className="text-[0.9375rem] text-mute">
          {tr("These are the latest {0}. Older ones are on the page of each wallet.", MAX_LATEST)}
        </p>
      )}
      <p className="text-[0.9375rem] text-mute">
        {tr(
          "Coins that leave aren't always sold. They may have been lent out, or gone to another wallet of the same owner that isn't listed here."
        )}{" "}
        {tr("Open a wallet to be told about its next big move.")}
      </p>
    </div>
  );
}
