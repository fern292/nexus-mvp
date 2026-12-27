"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/icons";
import {
  Change,
  inputClass,
  linkClass,
  Notice,
  Panel,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type CoinPage, type MarketCoin } from "@/lib/client-api";
import { formatAmount, formatGain, formatUsd } from "@/lib/format";
import { gainPercent, measurePosition, type Purchase } from "@/lib/position";

const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** Today where the visitor is, as 2026-03-14. */
function today() {
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Cents are enough from a dollar up. Below that, four digits that say something. */
const roundDollars = (usd: number) =>
  usd >= 1 ? usd.toFixed(2) : String(Number(usd.toPrecision(4)));

function PurchaseForm({
  coin,
  kind,
  purchase,
  suggested,
  onClose,
}: {
  coin: MarketCoin;
  kind: Purchase["kind"];
  /** The one to change. Without it, a new one. */
  purchase?: Purchase;
  /** How many coins to start with. */
  suggested: number;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isSale = kind === "SELL";
  const id = useId();
  const [day, setDay] = useState(purchase?.boughtOn ?? "");
  const [amount, setAmount] = useState(String(purchase?.amount ?? (suggested || "")));
  const [paid, setPaid] = useState(purchase ? String(purchase.paidUsd) : "");

  const path = `/api/market/coins/${encodeURIComponent(coin.id ?? coin.contract)}/price?day=${day}`;
  const price = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: { usd: number | null } }>(path),
    enabled: /^20\d\d-\d\d-\d\d$/.test(day) && day <= today(),
    staleTime: Infinity,
  });
  const usd = price.data?.data.usd ?? null;
  const count = Number(amount.replace(/,/g, ""));
  const total = usd !== null && count > 0 ? usd * count : null;

  const done = async () => {
    // The totals of the portfolio count it too.
    await queryClient.invalidateQueries();
    onClose();
  };
  const body = { kind, contract: coin.contract, boughtOn: day, amount, paidUsd: paid };
  const save = useMutation({
    mutationFn: () =>
      purchase
        ? api(`/api/purchases/${purchase.id}`, "PUT", body)
        : api("/api/purchases", "POST", body),
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: () => api(`/api/purchases/${purchase?.id}`, "DELETE"),
    onSuccess: done,
  });
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;
  const label = "mb-2 block text-[15px] font-medium text-soft";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor={`${id}-day`} className={label}>
          When did you {isSale ? "sell" : "buy"} it?
        </label>
        <input
          id={`${id}-day`}
          type="date"
          required
          min="2009-01-03"
          max={today()}
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-amount`} className={label}>
          How much {coin.symbol} did you {isSale ? "sell" : "buy"}?
        </label>
        <input
          id={`${id}-amount`}
          placeholder="Amount, like 1.5"
          inputMode="decimal"
          autoComplete="off"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-paid`} className={label}>
          What did you {isSale ? "get for it" : "pay"} in total, in dollars?
        </label>
        <input
          id={`${id}-paid`}
          placeholder={isSale ? "Like 250" : "Like 250, or 0 if it was free"}
          inputMode="decimal"
          autoComplete="off"
          required
          value={paid}
          onChange={(e) => setPaid(e.target.value)}
          className={inputClass}
        />
        {total !== null && usd !== null && (
          <p className="mt-2 text-sm text-mute">
            {coin.symbol} was about {formatUsd(usd)} that day.{" "}
            <button
              type="button"
              onClick={() => setPaid(roundDollars(total))}
              className={linkClass}
            >
              Use {formatUsd(total)}
            </button>
          </p>
        )}
        {price.data && usd === null && (
          <p className="mt-2 text-sm text-mute">Nobody recorded its price that day.</p>
        )}
      </div>
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          {save.isPending ? "Saving..." : isSale ? "Save sale" : "Save purchase"}
        </button>
        {purchase && (
          <button
            type="button"
            disabled={busy}
            onClick={() => remove.mutate()}
            className={secondaryButton}
          >
            Delete
          </button>
        )}
        <button type="button" onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** What someone has of a coin, when they bought and sold it, and how it did since. */
export function PositionPanel({
  coin,
  held,
  purchases,
}: Pick<CoinPage, "coin" | "held" | "purchases">) {
  const [open, setOpen] = useState<Purchase | "BUY" | "SELL" | null>(null);
  const amount = held?.amount ?? 0;
  const position = measurePosition(purchases, amount, coin.price);
  const first = purchases.findLast((p) => p.kind === "BUY");
  const hasSales = purchases.some((p) => p.kind === "SELL");

  const facts: Array<[string, React.ReactNode, React.ReactNode?]> = [
    [
      "You have",
      `${formatAmount(amount)} ${coin.symbol}`,
      held && held.places.length > 0 ? `In ${held.places.join(", ")}` : null,
    ],
    ["Worth now", formatUsd(held ? held.valueUsd : 0)],
  ];
  if (position && position.averageUsd !== null && held) {
    facts.push(
      [
        "You paid",
        formatUsd(position.costUsd),
        `${formatUsd(position.averageUsd)} each on average`,
      ],
      [
        "Gain or loss",
        position.gainUsd === null ? (
          "—"
        ) : (
          <Change
            key="gain"
            percent={position.gainPercent ?? position.gainUsd}
            text={formatGain(position.gainUsd)}
          />
        ),
        position.gainPercent !== null && (
          <>
            <Change percent={position.gainPercent} /> since {first && formatDay(first.boughtOn)}
          </>
        ),
      ]
    );
  }

  if (position && position.takenUsd !== null) {
    facts.push([
      "From sales",
      <Change key="taken" percent={position.takenUsd} text={formatGain(position.takenUsd)} />,
      "Above or below what those coins cost",
    ]);
  }

  return (
    <Panel title={`Your ${coin.name}`}>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        {facts.map(([label, value, note]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[15px] text-mute">{label}</dt>
            <dd>
              <span className="block break-words text-xl font-medium tabular-nums">{value}</span>
              {note && <span className="block break-words text-sm text-mute">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {position && position.unexplained > 0 && (
        <p className="mt-4 text-[15px] text-mute">
          You haven&apos;t said what {formatAmount(position.unexplained)} {coin.symbol} of these
          cost, so the gain or loss leaves them out.
        </p>
      )}
      {position && position.unexplainedSales > 0 && (
        <p className="mt-4 text-[15px] text-mute">
          You sold {formatAmount(position.unexplainedSales)} {coin.symbol} more than the purchases
          before it add up to. What those made can&apos;t be known until you add when you bought
          them.
        </p>
      )}
      {purchases.length === 0 && (
        <p className="mt-4 max-w-prose text-[15px] text-mute">
          Nexus can see how much you have, but not when you bought it or what you paid. Add that to
          see how it did since.
        </p>
      )}

      {purchases.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-1 text-[15px] font-medium text-soft">
            {hasSales ? "Purchases and sales" : "Purchases"}
          </h3>
          <ul>
            {purchases.map((p) => {
              const isSale = p.kind === "SELL";
              const worth = coin.price === null ? null : p.amount * coin.price;
              const made = position?.sales.get(p.id) ?? null;
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 border-t border-line py-3 text-[15px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{formatDay(p.boughtOn)}</p>
                    <p className="text-sm tabular-nums text-mute">
                      {isSale ? "Sold" : "Bought"} {formatAmount(p.amount)} {coin.symbol} for{" "}
                      {formatUsd(p.paidUsd)}
                      <span className="hidden sm:inline">
                        , {formatUsd(p.paidUsd / p.amount)} each
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      {isSale ? (
                        <>
                          <p className="font-medium">
                            <Change percent={made} text={made === null ? "—" : formatGain(made)} />
                          </p>
                          <p className="text-sm text-mute">from this sale</p>
                        </>
                      ) : (
                        <>
                          <p className="font-medium tabular-nums">{formatUsd(worth)}</p>
                          <p className="text-sm">
                            <Change percent={gainPercent(worth, p.paidUsd)} />
                          </p>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => setOpen(p)}
                      aria-label={`Edit the ${isSale ? "sale" : "purchase"} of ${formatDay(p.boughtOn)}`}
                      className={`${linkClass} -my-2 py-2`}
                    >
                      Edit
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          onClick={() => setOpen("BUY")}
          className={purchases.length ? secondaryButton : primaryButton}
        >
          <Icon name="plus" className="h-5 w-5" />
          Add a purchase
        </button>
        <button onClick={() => setOpen("SELL")} className={secondaryButton}>
          <Icon name="plus" className="h-5 w-5" />
          Add a sale
        </button>
      </div>

      {open && (
        <Dialog
          title={
            open === "BUY"
              ? `When you bought ${coin.name}`
              : open === "SELL"
                ? `When you sold ${coin.name}`
                : `Change this ${open.kind === "SELL" ? "sale" : "purchase"}`
          }
          onClose={() => setOpen(null)}
        >
          <PurchaseForm
            coin={coin}
            kind={typeof open === "string" ? open : open.kind}
            purchase={typeof open === "string" ? undefined : open}
            suggested={
              open === "SELL"
                ? 0
                : position
                  ? Number(position.unexplained.toPrecision(12))
                  : Number(amount.toPrecision(15))
            }
            onClose={() => setOpen(null)}
          />
        </Dialog>
      )}
    </Panel>
  );
}
