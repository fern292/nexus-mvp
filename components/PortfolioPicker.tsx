"use client";

import { Icon } from "@/components/icons";
import { inputClass } from "@/components/ui";
import { usePortfolio } from "@/lib/use-portfolio";

/** Whether amounts come from wallets or were typed in. Said everywhere a portfolio is shown. */
export function SyncBadge({ isSynced, detail }: { isSynced: boolean; detail?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-mute">
      <Icon name={isSynced ? "sync" : "hand"} className="h-4 w-4" />
      {isSynced ? "Synced" : "By hand"}
      {detail && `, ${detail}`}
    </span>
  );
}

/** A dropdown that looks like the rest of Nexus and still opens the phone's own list. */
export function Select({ className = "", ...props }: React.ComponentProps<"select">) {
  return (
    <span className={`relative inline-flex min-w-0 ${className}`}>
      <select {...props} className={`${inputClass} appearance-none truncate !pr-10`} />
      <Icon
        name="down"
        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-mute"
      />
    </span>
  );
}

const MAX_TABS = 4;

/** Switches between portfolios. There is nothing to switch with only one. */
export function PortfolioPicker() {
  const { portfolios, portfolio, choose } = usePortfolio();
  if (!portfolios || portfolios.length < 2) return null;
  const options = [{ id: "", name: "All portfolios" }, ...portfolios];
  const current = portfolio?.id ?? "";
  const hasTabs = portfolios.length <= MAX_TABS;

  return (
    <>
      {hasTabs && (
        <div
          role="group"
          aria-label="Choose a portfolio"
          className="hidden max-w-full rounded-full bg-panel p-1 lg:flex"
        >
          {options.map(({ id, name }) => (
            <button
              key={id}
              onClick={() => choose(id)}
              aria-pressed={id === current}
              className={`max-w-[14rem] truncate rounded-full px-4 py-1.5 text-[0.9375rem] font-medium transition-colors ${
                id === current ? "bg-raised text-ink" : "text-mute hover:text-ink"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <Select
        aria-label="Portfolio"
        value={current}
        onChange={(e) => choose(e.target.value)}
        className={`max-w-[15rem] ${hasTabs ? "lg:hidden" : ""}`}
      >
        {options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
    </>
  );
}
