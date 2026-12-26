"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import { formatUnits } from "viem";
import {
  cardClass,
  Change,
  inputClass,
  Notice,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type Asset } from "@/lib/client-api";
import { formatAddress, formatBalance, formatUsd } from "@/lib/format";

export const walletName = (w: { label: string | null; ensName: string | null; address: string }) =>
  w.label || w.ensName || formatAddress(w.address);

/** Where a holding comes from: a wallet's name, or the portfolio it was typed into. */
const sourceName = ({ wallet, portfolio }: Asset) =>
  wallet ? walletName(wallet) : `${portfolio?.name}, by hand`;

export function TokenIcon({ symbol }: { symbol: string | null }) {
  return (
    <span
      aria-hidden
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-800 text-[10px] font-semibold text-gray-300"
    >
      {(symbol || "?").slice(0, 4)}
    </span>
  );
}

/** Change how much of a typed-in token there is, or take it out. */
function EditAmount({ asset, onClose }: { asset: Asset; onClose: () => void }) {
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
          aria-label={`Amount of ${asset.symbol || asset.name}`}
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
            Save
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => remove.mutate()}
            className={secondaryButton}
          >
            Remove
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
        </div>
      </div>
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
    </form>
  );
}

export function HoldingsTable({
  assets,
  totalUsd,
  editable = false,
}: {
  assets: Asset[];
  /** Adds a "share of portfolio" column. */
  totalUsd?: number;
  /** Lets the amounts of typed-in tokens be changed. */
  editable?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className={`${cardClass} overflow-x-auto`}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-left text-xs text-gray-400">
            <th className="px-4 py-3 font-medium">Token</th>
            <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Price</th>
            <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">24h</th>
            <th className="hidden px-4 py-3 text-right font-medium md:table-cell">Balance</th>
            <th className="px-4 py-3 text-right font-medium">Value</th>
            {totalUsd !== undefined && (
              <th className="hidden px-4 py-3 text-right font-medium lg:table-cell">Share</th>
            )}
            {editable && (
              <th className="py-3 pr-4">
                <span className="sr-only">Change</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800/70">
          {assets.map((asset) => (
            <Fragment key={asset.id}>
              <tr className="hover:bg-gray-900">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <TokenIcon symbol={asset.symbol} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        {asset.name || asset.symbol || formatAddress(asset.contract)}
                      </p>
                      <p className="truncate text-xs text-gray-400">{sourceName(asset)}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-right tabular-nums text-gray-200 sm:table-cell">
                  {formatUsd(asset.priceUsd)}
                </td>
                <td className="hidden px-4 py-3 text-right sm:table-cell">
                  <Change percent={asset.change24h} />
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-200 md:table-cell">
                  {formatBalance(asset.balance, asset.decimals)} {asset.symbol}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className="font-medium text-white">
                    {asset.valueUsd === null ? "No price" : formatUsd(asset.valueUsd)}
                  </span>
                  <span className="block text-xs text-gray-400 md:hidden">
                    {formatBalance(asset.balance, asset.decimals)} {asset.symbol}
                  </span>
                </td>
                {totalUsd !== undefined && (
                  <td className="hidden px-4 py-3 text-right tabular-nums text-gray-400 lg:table-cell">
                    {asset.valueUsd !== null && totalUsd > 0
                      ? `${((asset.valueUsd / totalUsd) * 100).toFixed(1)}%`
                      : "—"}
                  </td>
                )}
                {editable && (
                  <td className="py-3 pr-4 text-right">
                    <button
                      onClick={() => setEditing(editing === asset.id ? null : asset.id)}
                      aria-expanded={editing === asset.id}
                      aria-label={`Edit ${asset.name || asset.symbol}`}
                      className="text-sm text-indigo-300 hover:text-indigo-200"
                    >
                      Edit
                    </button>
                  </td>
                )}
              </tr>
              {editable && editing === asset.id && (
                <tr>
                  <td colSpan={7} className="px-4 pb-4">
                    <EditAmount asset={asset} onClose={() => setEditing(null)} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NoHoldings({ filtered, isSynced }: { filtered?: boolean; isSynced: boolean }) {
  return (
    <div className={`${cardClass} p-10 text-center`}>
      <p className="font-medium text-gray-200">
        {filtered ? "No tokens match" : "No tokens found yet"}
      </p>
      <p className="mt-1 text-sm text-gray-400">
        {filtered
          ? "Try another name or wallet."
          : isSynced
            ? "Press Sync now to read what your wallets hold."
            : "Search for a token and say how much of it you have."}
      </p>
    </div>
  );
}
