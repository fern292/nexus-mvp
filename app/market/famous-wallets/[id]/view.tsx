"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { useSignInFirst } from "@/components/SignIn";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton, Switch } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { type FamousDetails, famousOwner, FOLLOW_FROM } from "@/lib/famous-list";
import { formatAddress, formatAmount } from "@/lib/format";
import { MoveText } from "@/components/MoveText";

const FOLLOWS = "/api/famous/follows";
/** Not the smallest, or an exchange would be heard from all day. */
const USUAL = FOLLOW_FROM[1];

/** Whether to hear about big moves, and how big. */
function Follow({ id }: { id: string }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { isSignedIn, first, signIn } = useSignInFirst();
  const { data } = useApi<{ data: Record<string, number> }>(FOLLOWS, isSignedIn);
  const from = data?.data[id];
  const save = useMutation({
    mutationFn: (minUsd: number | null) =>
      minUsd === null
        ? api(`/api/famous/${id}/follow`, "DELETE")
        : api(`/api/famous/${id}/follow`, "PUT", { minUsd }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [FOLLOWS] }),
  });
  return (
    <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{tr("Tell me about big moves")}</h2>
          <p className="text-[0.9375rem] text-mute">
            {tr("Folioheron looks about every 15 minutes, and sends you a notification.")}
          </p>
        </div>
        <Switch
          label={tr("Tell me about big moves")}
          checked={from !== undefined}
          disabled={save.isPending || (isSignedIn && !data)}
          onChange={() => first(() => save.mutate(from === undefined ? USUAL : null))}
        />
      </div>
      {from !== undefined && (
        <div role="group" aria-label={tr("How big")} className="flex flex-wrap gap-2">
          {FOLLOW_FROM.map((usd) => (
            <button
              key={usd}
              onClick={() => save.mutate(usd)}
              disabled={save.isPending}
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
      )}
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
      {signIn}
    </section>
  );
}

export function FamousOwnerView({ id }: { id: string }) {
  const tr = useTr();
  const owner = famousOwner(id)!;
  const { data, error } = useApi<{ data: FamousDetails }>(`/api/famous/${id}`);
  const wallet = data?.data;
  const addresses = [
    ...(owner.bitcoin ?? []).map((a) => [a, "Bitcoin", `https://mempool.space/address/${a}`]),
    ...(owner.ethereum ?? []).map((a) => [a, "Ethereum", `https://etherscan.io/address/${a}`]),
    ...(owner.arbitrum ?? []).map((a) => [a, "Arbitrum", `https://arbiscan.io/address/${a}`]),
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={owner.name} subtitle={tr(owner.what)}>
        <Link href="/market/famous-wallets" className={linkClass}>
          {tr("All famous wallets")}
        </Link>
        <ShareLink
          path={`/market/famous-wallets/${owner.id}`}
          title={tr("{0}: crypto wallets and big moves", owner.name)}
        />
      </PageHeader>
      <Follow id={id} />
      {error && !wallet && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!wallet && !error && <Skeleton className="h-96" />}
      {wallet && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
          <Panel title={tr("What it holds")}>
            <p className="font-mono text-3xl font-medium">{tr.price(wallet.totalUsd)}</p>
            <p suppressHydrationWarning className="text-[0.9375rem] text-mute">
              {tr("Looked at {0}", tr.ago(wallet.readAt))}
            </p>
            <ul className="mt-3 divide-y divide-line">
              {wallet.coins.slice(0, 25).map((coin) => (
                <li key={coin.contract} className="flex items-center gap-3 py-3">
                  <TokenMark contract={coin.contract} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{coin.name}</span>
                    <span className="block text-sm text-mute">
                      {formatAmount(coin.amount)} {coin.symbol}
                    </span>
                  </span>
                  <span className="font-mono text-[0.9375rem] font-medium">
                    {tr.price(coin.valueUsd)}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="space-y-6">
            <Panel title={tr("Big moves")}>
              {wallet.moves.length === 0 ? (
                <p className="text-soft">
                  {tr("None of $1 million or more since Folioheron started to look.")}
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {wallet.moves.map((move) => (
                    <li
                      key={`${move.createdAt}${move.contract}`}
                      className="flex items-center gap-3 py-3"
                    >
                      <TokenMark contract={move.contract} />
                      <span className="min-w-0 flex-1">
                        <MoveText move={move} />
                      </span>
                      <span suppressHydrationWarning className="text-sm text-mute">
                        {tr.ago(move.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-[0.9375rem] text-mute">
                {tr(
                  "Coins that leave aren't always sold. They may have been lent out, or gone to another wallet of the same owner that isn't listed here."
                )}
              </p>
            </Panel>
            <Panel title={tr("The wallets")}>
              <p className="text-soft">
                {tr.rich("The owner said that these are theirs. <0>See where</0>.", (s) => (
                  <a href={owner.source} target="_blank" rel="noreferrer" className={linkClass}>
                    {s}
                  </a>
                ))}
              </p>
              <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto" tabIndex={0}>
                {addresses.map(([address, network, link]) => (
                  <li key={address} className="flex justify-between gap-4">
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      title={address}
                      className={`${linkClass} font-mono`}
                    >
                      {formatAddress(address)}
                    </a>
                    <span className="text-mute">{network}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
