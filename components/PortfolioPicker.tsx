"use client";

import { inputClass } from "@/components/ui";
import { usePortfolio } from "@/lib/use-portfolio";

export function SyncBadge({ isSynced }: { isSynced: boolean }) {
  return (
    <span
      className={`shrink-0 rounded px-2 py-0.5 text-xs font-normal ${
        isSynced ? "bg-teal-900/50 text-teal-200" : "bg-gray-800 text-gray-300"
      }`}
    >
      {isSynced ? "Synced" : "By hand"}
    </span>
  );
}

/** Switches between portfolios. There is nothing to switch with only one. */
export function PortfolioPicker() {
  const { portfolios, portfolio, choose } = usePortfolio();
  if (!portfolios || portfolios.length < 2) return null;
  return (
    <select
      aria-label="Portfolio"
      value={portfolio?.id ?? ""}
      onChange={(e) => choose(e.target.value)}
      className={`${inputClass} !w-auto max-w-full py-2`}
    >
      <option value="">All portfolios</option>
      {portfolios.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
