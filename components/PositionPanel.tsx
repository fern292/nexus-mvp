"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/icons";
import { PlaceField } from "@/components/PlaceField";
import { PurchaseFields } from "@/components/PurchaseFields";
import {
  Change,
  inputClass,
  linkClass,
  Notice,
  Panel,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import {
  api,
  errorMessage,
  type CoinPage,
  type MarketCoin,
  refreshHoldings,
} from "@/lib/client-api";
import { stakedWith } from "@/lib/earning";
import { formatAmount, formatDay, formatGain, formatUsd } from "@/lib/format";
import { gainPercent, measurePosition, type Purchase } from "@/lib/position";
import { usePortfolio } from "@/lib/use-portfolio";

/** What a trade does to the amount someone has. */
function CountChoice({
  coin,
  held,
  isSale,
  options,
  value,
  canBeCounted,
  unexplained,
  onChange,
}: {
  coin: MarketCoin;
  held: number;
  isSale: boolean;
  options: Array<{ id: string; name: string; amount: number }>;
  /** A portfolio, or empty when the amount stays as it is. */
  value: string;
  /** Whether the coins can be among those that are there. */
  canBeCounted: boolean;
  /** How many of the coins that are there have no purchase yet. */
  unexplained: number;
  onChange: (value: string) => void;
}) {
  const name = useId();
  const amount = `${formatAmount(held)} ${coin.symbol}`;
  const row = "flex cursor-pointer items-start gap-3 py-1.5";
  const radio = "mt-1 h-4 w-4 shrink-0 accent-accent";
  return (
    <fieldset className="text-[0.9375rem]">
      <legend className="mb-1 font-medium text-soft">
        {isSale
          ? `Are they still in the ${amount} you have?`
          : held > 0
            ? `Are these part of the ${amount} you have, or new?`
            : "Where do you keep them?"}
      </legend>
      {(canBeCounted || held > 0) && (
        <label className={canBeCounted ? row : `${row} cursor-default text-mute`}>
          <input
            type="radio"
            name={name}
            disabled={!canBeCounted}
            checked={value === ""}
            onChange={() => onChange("")}
            className={radio}
          />
          {isSale
            ? "No, they are out already"
            : held > 0
              ? canBeCounted
                ? "Part of what I have"
                : `Part of what I have (${
                    unexplained > 0
                      ? `only ${formatAmount(unexplained)} ${coin.symbol} of it has no purchase yet`
                      : "all of it has a purchase already"
                  })`
              : "Nowhere, only write it down"}
        </label>
      )}
      {options.map((p) => (
        <label key={p.id} className={row}>
          <input
            type="radio"
            name={name}
            checked={value === p.id}
            onChange={() => onChange(p.id)}
            className={radio}
          />
          <span>
            {isSale ? `Yes, take them out of ${p.name}` : `New, add them to ${p.name}`}
            {p.amount > 0 && (
              <span className="text-mute">
                {" "}
                ({formatAmount(p.amount)} {coin.symbol} there)
              </span>
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function PurchaseForm({
  coin,
  kind,
  held,
  unexplained,
  purchase,
  suggested,
  places,
  onClose,
}: {
  coin: MarketCoin;
  kind: Purchase["kind"];
  held: CoinPage["held"];
  /** How many of the coins that are there have no purchase yet. */
  unexplained: number;
  /** The one to change. Without it, a new one. */
  purchase?: Purchase;
  /** How many coins to start with. */
  suggested: number;
  /** Wallets and exchanges written with other purchases of the coin. */
  places: string[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { portfolios } = usePortfolio();
  const isSale = kind === "SELL";
  const id = useId();
  const [day, setDay] = useState(purchase?.boughtOn ?? "");
  const [amount, setAmount] = useState(String(purchase?.amount ?? (suggested || "")));
  const [paid, setPaid] = useState(purchase ? String(purchase.paidUsd) : "");
  const [isReward, setIsReward] = useState(purchase?.isReward ?? false);
  const [place, setPlace] = useState(purchase?.place ?? "");
  const [choice, setChoice] = useState<string | null>(null);

  const count = Number(amount.replace(/,/g, "")) || 0;
  const amountIn = (portfolio: string) => held?.typed.find((t) => t.id === portfolio)?.amount ?? 0;
  const options = (portfolios ?? [])
    .filter((p) => !p.isSynced && (!isSale || amountIn(p.id) > 0))
    .map((p) => ({ id: p.id, name: p.name, amount: amountIn(p.id) }))
    .sort((a, b) => b.amount - a.amount);
  // Coins kept by hand can't have more purchases than there are of them. A wallet's can, as some
  // may have been moved out.
  const inWallets = (held?.amount ?? 0) - options.reduce((sum, p) => sum + p.amount, 0) > 1e-9;
  const canBeCounted =
    isSale || inWallets || options.length === 0 || count <= unexplained * (1 + 1e-9);
  const usual = isSale
    ? suggested > 0
      ? ""
      : (options[0]?.id ?? "")
    : canBeCounted && (unexplained > 0 || (inWallets && !options[0]?.amount))
      ? ""
      : (options[0]?.id ?? "");
  const target = choice === null || (choice === "" && !canBeCounted) ? usual : choice;

  const done = async () => {
    // The totals of the portfolio count it too.
    await refreshHoldings(queryClient);
    onClose();
  };
  const body = {
    kind,
    contract: coin.contract,
    boughtOn: day,
    amount,
    paidUsd: paid,
    isReward,
    place,
  };
  const save = useMutation({
    mutationFn: () =>
      purchase
        ? api(`/api/purchases/${purchase.id}`, "PUT", body)
        : api("/api/purchases", "POST", { ...body, portfolioId: target || null }),
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: () => api(`/api/purchases/${purchase?.id}`, "DELETE"),
    onSuccess: done,
  });
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;
  const nameOf = (id?: string | null) => portfolios?.find((p) => p.id === id)?.name;
  const countedIn = nameOf(purchase?.portfolioId);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-5"
    >
      <div>
        <label
          htmlFor={`${id}-amount`}
          className="mb-2 block text-[0.9375rem] font-medium text-soft"
        >
          How much {coin.symbol} did you {isSale ? "sell" : isReward ? "get" : "buy"}?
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
      <PurchaseFields
        symbol={coin.symbol}
        coinKey={coin.id ?? coin.contract}
        amount={amount}
        day={day}
        paid={paid}
        onDay={setDay}
        onPaid={setPaid}
        isSale={isSale}
        isReward={isReward}
      />
      <PlaceField
        usual={purchase ? countedIn : nameOf(target)}
        known={[...places, ...(held?.places ?? [])]}
        value={place}
        onChange={setPlace}
      />
      {!isSale && (
        <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem]">
          <input
            type="checkbox"
            checked={isReward}
            onChange={(e) => setIsReward(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
          />
          These were a reward, for example from staking
        </label>
      )}
      {!purchase && options.length > 0 && (
        <CountChoice
          coin={coin}
          held={held?.amount ?? 0}
          isSale={isSale}
          options={options}
          value={target}
          canBeCounted={canBeCounted}
          unexplained={unexplained}
          onChange={setChoice}
        />
      )}
      {!purchase && target === "" && inWallets && (
        <p className="text-sm text-mute">
          Nexus reads what is in your wallets, so this doesn&apos;t change how much you have.
        </p>
      )}
      {countedIn && (
        <p className="text-sm text-mute">
          This counts in {countedIn}. Changing or deleting it changes how much you have there.
        </p>
      )}
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !portfolios} className={primaryButton}>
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

/** Said when purchases and sales leave more coins than there are, with ways to put that right. */
function Mismatch({
  coin,
  held,
  missing,
  onSell,
}: {
  coin: MarketCoin;
  held: CoinPage["held"];
  missing: number;
  onSell: () => void;
}) {
  const queryClient = useQueryClient();
  const { portfolios } = usePortfolio();
  const amountIn = (id: string) => held?.typed.find((t) => t.id === id)?.amount ?? 0;
  const typed = (portfolios ?? [])
    .filter((p) => !p.isSynced)
    .sort((a, b) => amountIn(b.id) - amountIn(a.id));
  const count = useMutation({
    mutationFn: (portfolioId: string) =>
      api("/api/purchases/match", "POST", { contract: coin.contract, portfolioId }),
    onSuccess: () => refreshHoldings(queryClient),
  });
  const has = held?.amount ?? 0;
  const rest = `${formatAmount(missing)} ${coin.symbol}`;
  return (
    <div className="mt-5 rounded-xl border border-warn bg-ground p-4 text-[0.9375rem]">
      <p>
        Your purchases and sales leave {formatAmount(has + missing)} {coin.symbol}, but you have{" "}
        {has > 0 ? formatAmount(has) : "none"}. What about the other {rest}?
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {typed.slice(0, 3).map((p) => (
          <button
            key={p.id}
            onClick={() => count.mutate(p.id)}
            disabled={count.isPending}
            className={secondaryButton}
          >
            I have them: add to {p.name}
          </button>
        ))}
        <button onClick={onSell} className={secondaryButton}>
          I sold them
        </button>
      </div>
      {typed.length === 0 && (
        <p className="mt-2 text-sm text-mute">
          If you keep them somewhere else, make a portfolio for that first, and don&apos;t sync it.
        </p>
      )}
      {count.error && <Notice tone="error">{errorMessage(count.error)}</Notice>}
    </div>
  );
}

/** What someone has of a coin, when they bought and sold it, and how it did since. */
export function PositionPanel({
  coin,
  held,
  purchases,
}: Pick<CoinPage, "coin" | "held" | "purchases">) {
  const [open, setOpen] = useState<Purchase | "BUY" | "SELL" | null>(null);
  /** How many coins the form for a sale starts with. */
  const [sold, setSold] = useState(0);
  const amount = held?.amount ?? 0;
  const position = measurePosition(purchases, amount, coin.price);
  const rewards = purchases.filter((p) => p.isReward);
  const traded = purchases.filter((p) => !p.isReward);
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
  if (held && held.lent.length > 0) {
    facts.push([
      "Lent out",
      `${formatAmount(held.lent.reduce((sum, l) => sum + l.amount, 0))} ${coin.symbol}`,
      `On ${[...new Set(held.lent.map((l) => l.service))].join(" and ")}, where interest is added to it`,
    ]);
  }
  const service = stakedWith(coin.contract);
  if (held && service) {
    facts.push([
      "Staked",
      `With ${service}`,
      "This coin stands for coins that are staked and earn rewards",
    ]);
  }
  if (position && position.averageUsd !== null && held) {
    facts.push(
      [
        rewards.length > 0 ? "What they cost" : "You paid",
        formatUsd(position.costUsd),
        `${formatUsd(position.averageUsd)} each on average${
          rewards.length > 0 ? ", with rewards for what they were worth" : ""
        }`,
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
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd>
              <span className="block break-words text-xl font-medium tabular-nums">{value}</span>
              {note && <span className="block break-words text-sm text-mute">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {position && position.unexplained > 0 && (
        <p className="mt-4 text-[0.9375rem] text-mute">
          You haven&apos;t said what {formatAmount(position.unexplained)} {coin.symbol} of these
          cost, so the gain or loss leaves them out.
        </p>
      )}
      {position && position.missing > 0 && (
        <Mismatch
          coin={coin}
          held={held}
          missing={position.missing}
          onSell={() => {
            setSold(Number(position.missing.toPrecision(12)));
            setOpen("SELL");
          }}
        />
      )}
      {position && position.unexplainedSales > 0 && (
        <p className="mt-4 text-[0.9375rem] text-mute">
          You sold {formatAmount(position.unexplainedSales)} {coin.symbol} more than the purchases
          before it add up to. What those made can&apos;t be known until you add when you bought
          them.
        </p>
      )}
      {purchases.length === 0 && (
        <p className="mt-4 max-w-prose text-[0.9375rem] text-mute">
          Nexus can see how much you have, but not when you bought it or what you paid. Add that to
          see how it did since.
        </p>
      )}

      {traded.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-1 text-[0.9375rem] font-medium text-soft">
            {hasSales ? "Purchases and sales" : "Purchases"}
          </h3>
          <ul>
            {traded.map((p) => {
              const isSale = p.kind === "SELL";
              const worth = coin.price === null ? null : p.amount * coin.price;
              const made = position?.sales.get(p.id) ?? null;
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 border-t border-line py-3 text-[0.9375rem]"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {formatDay(p.boughtOn)}
                      {p.place && <span className="font-normal text-mute"> in {p.place}</span>}
                    </p>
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
      {rewards.length > 0 && (
        <details className="mt-4 border-t border-line pt-3 text-[0.9375rem]">
          <summary className="cursor-pointer rounded">
            <span className="font-medium">
              {rewards.length === 1 ? "1 reward" : `${rewards.length} rewards`}:{" "}
              {formatAmount(rewards.reduce((sum, r) => sum + r.amount, 0))} {coin.symbol}
            </span>{" "}
            <span className="text-mute">
              worth {formatUsd(rewards.reduce((sum, r) => sum + r.paidUsd, 0))} when{" "}
              {rewards.length === 1 ? "it" : "they"} came in
            </span>
          </summary>
          <ul className="mt-2 max-h-80 overflow-y-auto pr-1">
            {rewards.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 border-t border-line py-2.5"
              >
                <span className="tabular-nums">
                  {formatDay(r.boughtOn)}
                  <span className="block text-sm text-mute">
                    {formatAmount(r.amount)} {coin.symbol}, {formatUsd(r.paidUsd)}
                  </span>
                </span>
                <button
                  onClick={() => setOpen(r)}
                  aria-label={`Edit the reward of ${formatDay(r.boughtOn)}`}
                  className={`${linkClass} -my-2 py-2`}
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          onClick={() => setOpen("BUY")}
          className={purchases.length ? secondaryButton : primaryButton}
        >
          <Icon name="plus" className="h-5 w-5" />
          Add a purchase
        </button>
        <button
          onClick={() => {
            setSold(0);
            setOpen("SELL");
          }}
          className={secondaryButton}
        >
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
                : `Change this ${open.kind === "SELL" ? "sale" : open.isReward ? "reward" : "purchase"}`
          }
          onClose={() => setOpen(null)}
        >
          <PurchaseForm
            coin={coin}
            held={held}
            unexplained={position ? position.unexplained : amount}
            kind={typeof open === "string" ? open : open.kind}
            purchase={typeof open === "string" ? undefined : open}
            suggested={
              open === "SELL"
                ? sold
                : position
                  ? Number(position.unexplained.toPrecision(12))
                  : Number(amount.toPrecision(15))
            }
            places={purchases.flatMap((p) => p.place ?? [])}
            onClose={() => setOpen(null)}
          />
        </Dialog>
      )}
    </Panel>
  );
}
