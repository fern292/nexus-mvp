"use client";

import { formatAddress, formatBalance, formatUsd } from "@/lib/format";
import type { Asset } from "@/lib/client-api";
import { cardClass, Change } from "@/components/ui";

export const walletName = (w: { label: string | null; ensName: string | null; address: string }) =>
  w.label || w.ensName || formatAddress(w.address);

function TokenIcon({ symbol }: { symbol: string | null }) {
  return (
    <span
      aria-hidden
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-800 text-[10px] font-semibold text-gray-300"
    >
      {(symbol || "?").slice(0, 4)}
    </span>
  );
}

export function HoldingsTable({
  assets,
  totalUsd,
}: {
  assets: Asset[];
  /** Adds a "share of portfolio" column. */
  totalUsd?: number;
}) {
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
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800/70">
          {assets.map((asset) => (
            <tr key={asset.id} className="hover:bg-gray-900">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <TokenIcon symbol={asset.symbol} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {asset.name || asset.symbol || formatAddress(asset.contract)}
                    </p>
                    <p className="truncate text-xs text-gray-400">{walletName(asset.wallet)}</p>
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NoHoldings({ filtered }: { filtered?: boolean }) {
  return (
    <div className={`${cardClass} p-10 text-center`}>
      <p className="font-medium text-gray-200">
        {filtered ? "No tokens match" : "No tokens found yet"}
      </p>
      <p className="mt-1 text-sm text-gray-400">
        {filtered
          ? "Try another name or wallet."
          : "Press Sync now to read your wallet's Ethereum balances."}
      </p>
    </div>
  );
}
