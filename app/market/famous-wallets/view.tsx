"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  linkClass,
  Notice,
  PageHeader,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { FAMOUS, type FamousSummary } from "@/lib/famous-list";
import { MoveText } from "@/components/MoveText";

export function FamousView() {
  const tr = useTr();
  const isSignedIn = useSession().status === "authenticated";
  const { data, error } = useApi<{ data: FamousSummary[] }>("/api/famous");
  const follows = useApi<{ data: Record<string, number> }>("/api/famous/follows", isSignedIn);

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Famous wallets")}
        subtitle={tr("What well-known owners hold, and when they move a lot of it")}
      >
        <Link href="/market" className={linkClass}>
          {tr("Market Watch")}
        </Link>
        <Link href="/market/big-moves" className={secondaryButton}>
          {tr("Latest big moves")}
        </Link>
      </PageHeader>
      {error && !data && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!data && !error && <Skeleton className="h-96" />}
      <ul className="grid gap-4 md:grid-cols-2">
        {data?.data.map((wallet) => {
          const owner = FAMOUS.find((o) => o.id === wallet.id);
          if (!owner) return null;
          return (
            <li key={owner.id}>
              <Link
                href={`/market/famous-wallets/${owner.id}`}
                className={`${cardClass} flex h-full flex-col gap-3 p-5 hover:ring-1 hover:ring-edge sm:p-6`}
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="text-lg font-semibold">{owner.name}</span>
                  <span className="font-mono text-lg font-medium">
                    {tr.usdShort(wallet.totalUsd)}
                  </span>
                </span>
                <span className="text-soft">{tr(owner.what)}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.9375rem] text-mute">
                  <span suppressHydrationWarning>
                    {wallet.lastMove ? (
                      <>
                        <MoveText move={wallet.lastMove} /> · {tr.ago(wallet.lastMove.createdAt)}
                      </>
                    ) : (
                      tr("No big move seen yet")
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    {follows.data?.data[owner.id] !== undefined && (
                      <span className="flex items-center gap-1 text-accent">
                        <Icon name="bell" className="h-4 w-4" />
                        {tr("Following")}
                      </span>
                    )}
                    <span className="flex -space-x-2">
                      {wallet.coins.map((coin) => (
                        <TokenMark
                          key={coin.contract}
                          contract={coin.contract}
                          className="h-7 w-7"
                        />
                      ))}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-[0.9375rem] text-mute">
        {tr(
          "Only wallets whose owner said in public that they are theirs. They count about fifty well-known coins, and may have others. None of it counts in your own total."
        )}
      </p>
    </div>
  );
}
