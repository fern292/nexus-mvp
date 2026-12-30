"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { formatUnits } from "viem";
import {
  Change,
  inputClass,
  linkClass,
  Notice,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { Icon, TokenMark, Trend } from "@/components/icons";
import { api, errorMessage, useApi, type Asset, type HeldCoin } from "@/lib/client-api";
import { formatAddress, formatPercent } from "@/lib/format";
import { stakedWith } from "@/lib/earning";
import { elsewhere, owedCoin } from "@/lib/networks";
import type { Tr } from "@/lib/language";
import { usePortfolio } from "@/lib/use-portfolio";

export const walletName = (w: { label: string | null; ensName: string | null; address: string }) =>
  w.label || w.ensName || formatAddress(w.address);

/** Where a holding comes from: a wallet's name, or the portfolio it was typed into. */
const sourceName = (tr: Tr, { wallet, portfolio }: Omit<Asset, "gain">) =>
  wallet ? walletName(wallet) : tr("{0}, by hand", portfolio?.name);

/** A coin's own page, with when it was bought and how it did since. */
const coinHref = ({ contract }: Asset) =>
  `/portfolio/${encodeURIComponent(owedCoin(contract) ?? contract)}`;

/** What someone does with a coin, when it isn't simply in a wallet. */
function describeUse(tr: Tr, { contract, places }: HeldCoin): string | null {
  if (owedCoin(contract)) return tr("Borrowed on Aave");
  const service = stakedWith(contract);
  const services = [...new Set(places.flatMap((p) => p.lentOn ?? []))];
  const isAll = places.every((p) => p.lentOn);
  const uses = [
    service && tr("Staked with {0}", service),
    services.length > 0 &&
      tr(isAll ? "Lent out on {0}" : "Partly lent out on {0}", tr.list(services)),
  ].filter(Boolean);
  return uses.length > 0 ? uses.join(" · ") : null;
}

/** Change how much of a typed-in token there is, or take it out. */
function EditAmount({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState(() => formatUnits(BigInt(asset.balance), asset.decimals));
  const path = `/api/portfolios/${asset.portfolio?.id}/tokens/${asset.id}`;
  const done = async () => {
    await queryClient.invalidateQueries();
    onClose();
  };
  const save = useMutation({ mutationFn: () => api(path, "PUT", { amount }), onSuccess: done });
  const remove = useMutation({ mutationFn: () => api(path, "DELETE"), onSuccess: done });
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label={tr("Amount of {0}", asset.symbol || asset.name)}
          inputMode="decimal"
          autoComplete="off"
          autoFocus
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={`${inputClass} sm:max-w-xs`}
        />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primaryButton}>
            {tr("Save")}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => remove.mutate()}
            className={secondaryButton}
          >
            {tr("Remove")}
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            {tr("Cancel")}
          </button>
        </div>
      </div>
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
    </form>
  );
}

/** The last seven days of each token's price. Empty while loading, or when nobody has them. */
function useTrends(): Record<string, number[]> {
  const { scoped } = usePortfolio();
  return useApi<{ data: Record<string, number[]> }>(scoped("/api/assets/trends")).data?.data ?? {};
}

/** The coins that show signs of a scam. */
function useDangers(): string[] {
  const { scoped } = usePortfolio();
  const path = scoped("/api/assets/risks");
  // They are looked at once a day, so there is nothing to ask for every minute.
  const { data } = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: string[] }>(path),
    staleTime: 60 * 60 * 1000,
  });
  return data?.data ?? [];
}

/** One of the places a coin is kept in, under the line with all of it. */
function Place({ place, coin }: { place: HeldCoin["places"][number]; coin: HeldCoin }) {
  const tr = useTr();
  const network = elsewhere(place.chainId, place.contract);
  return (
    <li className="flex items-baseline justify-between gap-4 py-2">
      <span className="min-w-0 break-words">
        {sourceName(tr, place)}
        {network && <span className="text-mute"> {tr("on {0}", network)}</span>}
        {place.lentOn && (
          <span className="block text-sm text-mute">{tr("Lent out on {0}", place.lentOn)}</span>
        )}
      </span>
      <span className="shrink-0 text-right font-mono text-sm tabular-nums">
        {tr.balance(place.balance, place.decimals)} {coin.symbol}
        <span className="block text-mute">
          {place.valueUsd === null ? tr("No price") : tr.usd(place.valueUsd)}
        </span>
      </span>
    </li>
  );
}

export function HoldingsTable({
  assets,
  totalUsd,
  editable = false,
}: {
  assets: HeldCoin[];
  /** Everything on screen together, for each token's share. */
  totalUsd: number;
  /** Lets the amounts of typed-in tokens be changed. */
  editable?: boolean;
}) {
  const tr = useTr();
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState<string[]>([]);
  const trends = useTrends();
  const dangers = useDangers();
  const { portfolioId } = usePortfolio();
  // Right after choosing another portfolio, the coins of the one before are still here.
  const canEdit = ({ places }: HeldCoin) =>
    editable && places.every(({ portfolio }) => portfolio?.id === portfolioId);
  const isOpen = ({ contract, places }: HeldCoin) => places.length > 1 && open.includes(contract);
  const right = "px-3 py-3 text-right font-mono text-sm tabular-nums";
  const head = "px-3 pb-2 text-right font-medium";
  return (
    <table className="w-full text-[0.9375rem]">
      <thead>
        <tr className="whitespace-nowrap text-xs uppercase tracking-wider text-mute">
          <th className="pb-2 text-left font-medium">{tr("Token")}</th>
          <th className={`${head} hidden sm:table-cell`}>{tr("Price")}</th>
          <th className={`${head} hidden md:table-cell`}>{tr("7 days")}</th>
          <th className={`${head} hidden sm:table-cell`}>{tr("24 hours")}</th>
          <th className={head}>{tr("Value")}</th>
          <th className={`${head} hidden md:table-cell`}>{tr("Since bought")}</th>
          <th className={`${head} hidden lg:table-cell`}>{tr("Share")}</th>
          {editable && (
            <th>
              <span className="sr-only">{tr("Change")}</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {assets.map((asset) => (
          <Fragment key={asset.contract}>
            <tr
              // The name is a link for everyone. The rest of the row is there to make it easy to hit.
              onClick={(e) => {
                if (!(e.target as Element).closest("a, button")) router.push(coinHref(asset));
              }}
              className="cursor-pointer border-t border-line hover:bg-raised/40"
            >
              <td className="w-full max-w-0 py-3">
                <div className="flex items-center gap-3">
                  <TokenMark contract={owedCoin(asset.contract) ?? asset.contract} />
                  <div className="min-w-0">
                    <Link
                      href={coinHref(asset)}
                      className="block truncate rounded font-semibold hover:underline"
                    >
                      {asset.name || asset.symbol || formatAddress(asset.contract)}
                    </Link>
                    <p className="truncate text-sm text-mute">
                      <span className="tabular-nums">
                        {tr.balance(asset.balance, asset.decimals)} {asset.symbol}
                      </span>
                      {asset.places.length === 1 && (
                        <>
                          {elsewhere(asset.chainId, asset.contract) &&
                            tr(" on {0}", elsewhere(asset.chainId, asset.contract))}
                          <span className="hidden sm:inline"> · {sourceName(tr, asset)}</span>
                        </>
                      )}
                    </p>
                    {dangers.includes(asset.contract) && (
                      <p className="flex items-center gap-1.5 text-sm font-medium text-loss">
                        <Icon name="warning" className="h-4 w-4 shrink-0" />
                        {tr("Signs of a scam")}
                      </p>
                    )}
                    {describeUse(tr, asset) && (
                      <p
                        className={`text-sm ${owedCoin(asset.contract) ? "text-loss" : "text-accent"}`}
                      >
                        {describeUse(tr, asset)}
                      </p>
                    )}
                    {asset.places.length > 1 && (
                      <button
                        onClick={() =>
                          setOpen(
                            isOpen(asset)
                              ? open.filter((contract) => contract !== asset.contract)
                              : [...open, asset.contract]
                          )
                        }
                        aria-expanded={isOpen(asset)}
                        aria-label={tr(
                          "{0} is in {1} places",
                          asset.name || asset.symbol,
                          asset.places.length
                        )}
                        className={`${linkClass} -mb-2 inline-flex items-center gap-1 py-1.5 text-sm`}
                      >
                        {tr("In {0} places", asset.places.length)}
                        <Icon
                          name="down"
                          className={`h-4 w-4 ${isOpen(asset) ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </div>
                </div>
              </td>
              <td className={`${right} hidden sm:table-cell`}>
                {/* What is owed has a price below zero, so that it is taken off the total. */}
                {tr.price(asset.priceUsd === null ? null : Math.abs(asset.priceUsd))}
              </td>
              <td className={`${right} hidden md:table-cell`}>
                {trends[asset.contract] ? (
                  <Trend
                    prices={trends[asset.contract]}
                    className="ml-auto h-[1.625rem] w-[5.25rem]"
                  />
                ) : (
                  <span className="text-mute">—</span>
                )}
              </td>
              <td className={`${right} hidden sm:table-cell`}>
                <Change percent={asset.change24h} />
              </td>
              <td className={`${right} ${editable ? "" : "pr-0 sm:pr-3"}`}>
                <span className="text-[0.9375rem] font-medium">
                  {asset.valueUsd === null ? tr("No price") : tr.usd(asset.valueUsd)}
                </span>
                <span className="block text-sm sm:hidden">
                  <Change percent={asset.change24h} />
                </span>
              </td>
              <td className={`${right} hidden md:table-cell`}>
                {asset.gain ? (
                  <>
                    <Change
                      percent={asset.gain.gainPercent ?? asset.gain.gainUsd}
                      text={tr.gain(asset.gain.gainUsd)}
                    />
                    {asset.gain.gainPercent !== null && (
                      <span className="block text-mute">
                        {formatPercent(asset.gain.gainPercent)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-mute">—</span>
                )}
              </td>
              <td className={`${right} hidden text-mute lg:table-cell`}>
                {asset.valueUsd !== null && asset.valueUsd >= 0 && totalUsd > 0
                  ? `${((asset.valueUsd / totalUsd) * 100).toFixed(1)}%`
                  : "—"}
              </td>
              {editable && (
                <td className="py-3 pl-2 text-right">
                  {canEdit(asset) && (
                    <button
                      onClick={() => setEditing(editing === asset.id ? null : asset.id)}
                      aria-expanded={editing === asset.id}
                      aria-label={tr("Edit {0}", asset.name || asset.symbol)}
                      className={`${linkClass} -my-2 py-2`}
                    >
                      {tr("Edit")}
                    </button>
                  )}
                </td>
              )}
            </tr>
            {isOpen(asset) && (
              <tr>
                <td colSpan={8} className="pb-4 sm:pl-[3.25rem]">
                  <ul
                    aria-label={tr("Where your {0} is", asset.name || asset.symbol)}
                    className="divide-y divide-line rounded-xl bg-raised/40 px-4 py-1"
                  >
                    {asset.places.map((place) => (
                      <Place key={place.id} place={place} coin={asset} />
                    ))}
                  </ul>
                </td>
              </tr>
            )}
            {canEdit(asset) && editing === asset.id && (
              <tr>
                <td colSpan={8} className="pb-4">
                  <EditAmount asset={asset} onClose={() => setEditing(null)} />
                </td>
              </tr>
            )}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}

export function NoHoldings({ filtered, isSynced }: { filtered?: boolean; isSynced: boolean }) {
  const tr = useTr();
  return (
    <div className="px-4 py-10 text-center">
      <Icon name={filtered ? "search" : "stack"} className="mx-auto h-9 w-9 text-accent" />
      <p className="mt-3 font-semibold">
        {filtered
          ? tr("No tokens match")
          : isSynced
            ? tr("No tokens found yet")
            : tr("Nothing in here yet")}
      </p>
      <p className="mt-1 text-mute">
        {filtered
          ? tr("Try another name or wallet.")
          : isSynced
            ? tr("Press Sync now to read what your wallets hold.")
            : tr("Search for a token and say how much of it you have.")}
      </p>
    </div>
  );
}
