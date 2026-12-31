"use client";

import { Select } from "@/components/PortfolioPicker";
import { readSpentAs, SPENT_AS, type SpentAs, tradeVerb } from "@/lib/spent";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { HideButton } from "@/components/HideAmounts";
import { useTr } from "@/components/Language";
import { OwnWords } from "@/components/OwnWords";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/icons";
import { PlaceField } from "@/components/PlaceField";
import { PurchaseFields, usePayment } from "@/components/PurchaseFields";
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
import { FIXING } from "@/lib/gaps";
import { paidText } from "@/lib/paid-text";
import { gainPercent, measurePosition, type Purchase } from "@/lib/position";
import { readNumber } from "@/lib/typed-number";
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
  const tr = useTr();
  const name = useId();
  const amount = `${tr.amount(held)} ${coin.symbol}`;
  const row = "flex cursor-pointer items-start gap-3 py-1.5";
  const radio = "mt-1 h-4 w-4 shrink-0 accent-accent";
  return (
    <fieldset className="text-[0.9375rem]">
      <legend className="mb-1 font-medium text-soft">
        {isSale
          ? tr("Are they still in the {0} you have?", amount)
          : held > 0
            ? tr("Are these part of the {0} you have, or new?", amount)
            : tr("Where do you keep them?")}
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
            ? tr("No, they are out already")
            : held > 0
              ? canBeCounted
                ? tr("Part of what I have")
                : tr(
                    "Part of what I have ({0})",
                    unexplained > 0
                      ? tr(
                          "only {0} {1} of it has no purchase yet",
                          tr.amount(unexplained),
                          coin.symbol
                        )
                      : tr("all of it has a purchase already")
                  )
              : tr("Nowhere, only write it down")}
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
            {isSale ? tr("Yes, take them out of {0}", p.name) : tr("New, add them to {0}", p.name)}
            {p.amount > 0 && (
              <span className="text-mute">
                {tr("({0} {1} there)", tr.amount(p.amount), coin.symbol)}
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
  soldBefore,
  purchase,
  suggested,
  places,
  onSaved,
  onClose,
}: {
  coin: MarketCoin;
  kind: Purchase["kind"];
  held: CoinPage["held"];
  /** How many of the coins that are there have no purchase yet. */
  unexplained: number;
  /** How many were sold that nobody wrote down buying. Those are gone, so buying them adds none. */
  soldBefore: number;
  /** The one to change. Without it, a new one. */
  purchase?: Purchase;
  /** How many coins to start with. */
  suggested: number;
  /** Wallets and exchanges written with other purchases of the coin. */
  places: string[];
  onSaved?: () => void;
  onClose: () => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { portfolios } = usePortfolio();
  const isSale = kind === "SELL";
  const id = useId();
  const [day, setDay] = useState(purchase?.boughtOn ?? "");
  const [amount, setAmount] = useState(String(purchase?.amount ?? (suggested || "")));
  const payment = usePayment(purchase);
  const [isReward, setIsReward] = useState(purchase?.isReward ?? false);
  const [spentAs, setSpentAs] = useState<SpentAs | null>(purchase?.spentAs ?? null);
  const [place, setPlace] = useState(purchase?.place ?? "");
  const [choice, setChoice] = useState<string | null>(null);

  const count = readNumber(amount) || 0;
  const amountIn = (portfolio: string) => held?.typed.find((t) => t.id === portfolio)?.amount ?? 0;
  const options = (portfolios ?? [])
    .filter((p) => !p.isSynced && (!isSale || amountIn(p.id) > 0))
    .map((p) => ({ id: p.id, name: p.name, amount: amountIn(p.id) }))
    .sort((a, b) => b.amount - a.amount);
  // Coins kept by hand can't have more purchases than there are of them. A wallet's can, as some
  // may have been moved out.
  const inWallets = (held?.amount ?? 0) - options.reduce((sum, p) => sum + p.amount, 0) > 1e-9;
  const canBeCounted =
    isSale || inWallets || options.length === 0 || count <= (unexplained + soldBefore) * (1 + 1e-9);
  const usual = isSale
    ? suggested > 0
      ? ""
      : (options[0]?.id ?? "")
    : canBeCounted && (unexplained + soldBefore > 0 || (inWallets && !options[0]?.amount))
      ? ""
      : (options[0]?.id ?? "");
  const target = choice === null || (choice === "" && !canBeCounted) ? usual : choice;

  const done = async () => {
    // The totals of the portfolio count it too.
    await refreshHoldings(queryClient);
    onClose();
    onSaved?.();
  };
  const body = {
    kind,
    contract: coin.contract,
    boughtOn: day,
    amount,
    ...payment.typed,
    isReward,
    spentAs,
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
      {isSale && (
        <div>
          <label
            htmlFor={`${id}-spent`}
            className="mb-2 block text-[0.9375rem] font-medium text-soft"
          >
            {tr("What happened to them?")}
          </label>
          <Select
            id={`${id}-spent`}
            value={spentAs ?? ""}
            onChange={(e) => setSpentAs(readSpentAs(e.target.value, "SELL"))}
            className="w-full"
          >
            <option value="">{tr("I sold them")}</option>
            {Object.entries(SPENT_AS).map(([as, name]) => (
              <option key={as} value={as}>
                {tr(name)}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div>
        <label
          htmlFor={`${id}-amount`}
          className="mb-2 block text-[0.9375rem] font-medium text-soft"
        >
          {tr(
            "How much {0} did you {1}?",
            coin.symbol,
            tr(tradeVerb({ isSale, isReward, spentAs }))
          )}
        </label>
        <input
          id={`${id}-amount`}
          placeholder={tr("Amount, like 1.5")}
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
        contract={coin.contract}
        coinKey={coin.id ?? coin.contract}
        replaces={purchase?.id}
        amount={amount}
        day={day}
        payment={payment}
        onDay={setDay}
        isSale={isSale}
        isReward={isReward}
        spentAs={spentAs}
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
          {tr("These were a reward, for example from staking")}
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
          {tr(
            "Folioheron reads what is in your wallets, so this doesn't change how much you have."
          )}
        </p>
      )}
      {countedIn && (
        <p className="text-sm text-mute">
          {tr(
            "This counts in {0}. Changing or deleting it changes how much you have there.",
            countedIn
          )}
        </p>
      )}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !portfolios} className={primaryButton}>
          {save.isPending
            ? tr("Saving...")
            : spentAs
              ? tr("Save")
              : isSale
                ? tr("Save sale")
                : tr("Save purchase")}
        </button>
        {purchase && (
          <button
            type="button"
            disabled={busy}
            onClick={() => remove.mutate()}
            className={secondaryButton}
          >
            {tr("Delete")}
          </button>
        )}
        <button type="button" onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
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
  const tr = useTr();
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
  const rest = `${tr.amount(missing)} ${coin.symbol}`;
  return (
    <div className="mt-5 rounded-xl border border-warn bg-ground p-4 text-[0.9375rem]">
      <p>
        {tr(
          "Your purchases and sales leave {0} {1}, but you have {2}. What about the other {3}?",
          tr.amount(has + missing),
          coin.symbol,
          has > 0 ? tr.amount(has) : tr("none"),
          rest
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {typed.slice(0, 3).map((p) => (
          <button
            key={p.id}
            onClick={() => count.mutate(p.id)}
            disabled={count.isPending}
            className={secondaryButton}
          >
            {tr("I have them: add to {0}", p.name)}
          </button>
        ))}
        <button onClick={onSell} className={secondaryButton}>
          {tr("I sold them")}
        </button>
      </div>
      {typed.length === 0 && (
        <p className="mt-2 text-sm text-mute">
          {tr(
            "If you keep them somewhere else, make a portfolio for that first, and don't sync it."
          )}
        </p>
      )}
      {count.error && <Notice tone="error">{tr.any(errorMessage(count.error))}</Notice>}
    </div>
  );
}

/** What someone has of a coin, when they bought and sold it, and how it did since. */
export function PositionPanel({
  coin,
  held,
  purchases,
}: Pick<CoinPage, "coin" | "held" | "purchases">) {
  const tr = useTr();
  const router = useRouter();
  // From the list of what needs fixing, which it leads back to.
  const isFixing = useSearchParams().get("add") === "purchase";
  const [open, setOpen] = useState<Purchase | "BUY" | "SELL" | null>(isFixing ? "BUY" : null);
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
      tr("You have"),
      `${tr.amount(amount)} ${coin.symbol}`,
      held && held.places.length > 0 ? tr("In {0}", held.places.join(", ")) : null,
    ],
    [tr("Worth now"), tr.usd(held ? held.valueUsd : 0)],
  ];
  if (held && held.lent.length > 0) {
    facts.push([
      tr("Lent out"),
      `${tr.amount(held.lent.reduce((sum, l) => sum + l.amount, 0))} ${coin.symbol}`,
      tr(
        "On {0}, where interest is added to it",
        tr.list([...new Set(held.lent.map((l) => l.service))])
      ),
    ]);
  }
  const service = stakedWith(coin.contract);
  if (held && service) {
    facts.push([
      tr("Staked"),
      tr("With {0}", service),
      tr("This coin stands for coins that are staked and earn rewards"),
    ]);
  }
  if (position && position.averageUsd !== null && held) {
    facts.push(
      [
        rewards.length > 0 ? tr("What they cost") : tr("You paid"),
        tr.usd(position.costUsd),
        tr(
          rewards.length > 0
            ? "{0} each on average, with rewards for what they were worth"
            : "{0} each on average",
          tr.usd(position.averageUsd)
        ),
      ],
      [
        tr("Gain or loss"),
        position.gainUsd === null ? (
          "—"
        ) : (
          <Change
            key="gain"
            percent={position.gainPercent ?? position.gainUsd}
            text={tr.gain(position.gainUsd)}
          />
        ),
        position.gainPercent !== null && (
          <>
            <Change percent={position.gainPercent} />{" "}
            {tr("since {0}", first && tr.day(first.boughtOn))}
          </>
        ),
      ]
    );
  }

  if (position && position.takenUsd !== null) {
    facts.push([
      tr("From sales"),
      <Change key="taken" percent={position.takenUsd} text={tr.gain(position.takenUsd)} />,
      tr("Above or below what those coins cost"),
    ]);
  }

  return (
    <Panel title={tr("Your {0}", coin.name)} aside={<HideButton className="-m-2" />}>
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
      {amount > 0 && coin.price !== null && (
        <Link
          href={`/portfolio/sell?coin=${encodeURIComponent(coin.contract)}`}
          className={`${linkClass} mt-4 inline-block py-1`}
        >
          {tr("What if I sold today?")}
        </Link>
      )}
      {position && position.unexplained > 0 && (
        <p className="mt-4 text-[0.9375rem] text-mute">
          {tr(
            "You haven't said what {0} {1} of these cost, so the gain or loss leaves them out.",
            tr.amount(position.unexplained),
            coin.symbol
          )}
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
          {tr(
            "You sold {0} {1} more than the purchases before it add up to. What those made can't be known until you add when you bought them.",
            tr.amount(position.unexplainedSales),
            coin.symbol
          )}
        </p>
      )}
      {purchases.length === 0 && (
        <p className="mt-4 max-w-prose text-[0.9375rem] text-mute">
          {tr(
            "Folioheron can see how much you have, but not when you bought it or what you paid. Add that to see how it did since."
          )}
        </p>
      )}
      {traded.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-1 text-[0.9375rem] font-medium text-soft">
            {hasSales ? tr("Purchases and sales") : tr("Purchases")}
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
                      {tr.day(p.boughtOn)}
                      {p.place && (
                        <span className="font-normal text-mute"> {tr("in {0}", p.place)}</span>
                      )}
                    </p>
                    <p className="text-sm tabular-nums text-mute">
                      {tr(
                        p.spentAs ? "{0} {1} {2}, worth {3}" : "{0} {1} {2} for {3}",
                        p.spentAs === "gift"
                          ? tr("Gave away")
                          : p.spentAs
                            ? tr("Spent")
                            : isSale
                              ? tr("Sold")
                              : tr("Bought"),
                        tr.amount(p.amount),
                        coin.symbol,
                        paidText(tr, p)
                      )}
                      <span className="hidden sm:inline">
                        {tr(", {0} each", paidText(tr, p, p.amount))}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      {p.spentAs === "gift" ? (
                        <p className="text-sm text-mute">{tr("gift")}</p>
                      ) : isSale ? (
                        <>
                          <p className="font-medium">
                            <Change percent={made} text={made === null ? "—" : tr.gain(made)} />
                          </p>
                          <p className="text-sm text-mute">{tr("from this sale")}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-medium tabular-nums">{tr.usd(worth)}</p>
                          <p className="text-sm">
                            <Change percent={gainPercent(worth, p.paidUsd)} />
                          </p>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => setOpen(p)}
                      aria-label={tr(
                        "Edit the {0} of {1}",
                        isSale ? tr("sale") : tr("purchase"),
                        tr.day(p.boughtOn)
                      )}
                      className={`${linkClass} -my-2 py-2`}
                    >
                      {tr("Edit")}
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
              {rewards.length === 1 ? tr("1 reward") : tr("{0} rewards", rewards.length)}:{" "}
              {tr.amount(rewards.reduce((sum, r) => sum + r.amount, 0))} {coin.symbol}
            </span>{" "}
            <span className="text-mute">
              {tr(
                "worth {0} when {1} came in",
                tr.usd(rewards.reduce((sum, r) => sum + r.paidUsd, 0)),
                rewards.length === 1 ? tr("it") : tr("they")
              )}
            </span>
          </summary>
          <ul className="mt-2 max-h-80 overflow-y-auto pr-1">
            {rewards.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 border-t border-line py-2.5"
              >
                <span className="tabular-nums">
                  {tr.day(r.boughtOn)}
                  <span className="block text-sm text-mute">
                    {tr.amount(r.amount)} {coin.symbol}, {paidText(tr, r)}
                  </span>
                </span>
                <button
                  onClick={() => setOpen(r)}
                  aria-label={tr("Edit the reward of {0}", tr.day(r.boughtOn))}
                  className={`${linkClass} -my-2 py-2`}
                >
                  {tr("Edit")}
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
          {tr("Add a purchase")}
        </button>
        <button
          onClick={() => {
            setSold(0);
            setOpen("SELL");
          }}
          className={secondaryButton}
        >
          <Icon name="plus" className="h-5 w-5" />
          {tr("Add a sale")}
        </button>
      </div>
      {open && (
        <Dialog
          title={
            open === "BUY"
              ? tr("When you bought {0}", coin.name)
              : open === "SELL"
                ? tr("When you sold {0}", coin.name)
                : tr(
                    "Change this {0}",
                    open.kind === "SELL"
                      ? tr("sale")
                      : open.isReward
                        ? tr("reward")
                        : tr("purchase")
                  )
          }
          onClose={() => setOpen(null)}
        >
          {open === "SELL" && (
            <div className="mb-4">
              <OwnWords contract={coin.contract} />
            </div>
          )}
          <PurchaseForm
            coin={coin}
            held={held}
            unexplained={position ? position.unexplained : amount}
            soldBefore={position?.unexplainedSales ?? 0}
            kind={typeof open === "string" ? open : open.kind}
            purchase={typeof open === "string" ? undefined : open}
            suggested={
              open === "SELL"
                ? sold
                : position
                  ? Number((position.unexplained || position.unexplainedSales).toPrecision(12))
                  : Number(amount.toPrecision(15))
            }
            places={purchases.flatMap((p) => p.place ?? [])}
            onSaved={isFixing ? () => router.push(FIXING) : undefined}
            onClose={() => setOpen(null)}
          />
        </Dialog>
      )}
    </Panel>
  );
}
