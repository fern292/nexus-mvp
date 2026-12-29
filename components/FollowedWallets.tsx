"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useTr } from "@/components/Language";
import { MoveText } from "@/components/MoveText";
import { cardClass, linkClass, Notice, quietButton } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { FAMOUS, type FamousSummary } from "@/lib/famous-list";

const FOLLOWS = "/api/famous/follows";

/** The famous wallets someone hears about, next to their other alerts. */
export function FollowedWallets() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const follows = useApi<{ data: Record<string, number> }>(FOLLOWS);
  const isAny = Object.keys(follows.data?.data ?? {}).length > 0;
  const { data: wallets } = useApi<{ data: FamousSummary[] }>("/api/famous", isAny);
  const stop = useMutation({
    mutationFn: (id: string) => api(`/api/famous/${id}/follow`, "DELETE"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [FOLLOWS] }),
  });
  if (!follows.data) return null;
  const owners = FAMOUS.filter(({ id }) => follows.data.data[id] !== undefined);

  return (
    <section aria-labelledby="followed-wallets" className={`${cardClass} p-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="followed-wallets" className="font-semibold">
          {tr("Famous wallets you follow")}
        </h2>
        <Link href="/market/famous-wallets" className={linkClass}>
          {tr("See all")}
        </Link>
      </div>
      {stop.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(stop.error))}</Notice>
        </div>
      )}
      {owners.length === 0 ? (
        <p className="mt-2 text-[0.9375rem] text-mute">
          {tr("None yet. Follow one, and you hear about it when it moves a lot.")}
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {owners.map(({ id, name }) => {
            const move = wallets?.data.find((w) => w.id === id)?.lastMove;
            return (
              <li key={id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <Link
                    href={`/market/famous-wallets/${id}`}
                    className="rounded font-medium hover:underline"
                  >
                    {name}
                  </Link>
                  <p className="text-sm text-mute">
                    {tr("Moves from ${0} million", follows.data.data[id] / 1e6)}
                  </p>
                  {move && (
                    <p className="text-sm text-mute">
                      <MoveText move={move} /> · {tr.ago(move.createdAt)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => stop.mutate(id)}
                  disabled={stop.isPending}
                  aria-label={tr("Stop following {0}", name)}
                  className={quietButton}
                >
                  {tr("Stop")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
