"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { OwnWords } from "@/components/OwnWords";
import { Select } from "@/components/PortfolioPicker";
import {
  cardClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  quietButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatPercent, formatUsd } from "@/lib/format";
import { type HeldCoin, type SellPlan, type SellStep, sumUp } from "@/lib/sell-plan";
import { readNumber } from "@/lib/typed-number";

const KEY = "/api/sell-steps";
type Answer = { data: SellPlan };

function AddStep({ held }: { held: HeldCoin[] }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const [contract, setContract] = useState(held[0].coin.contract);
  const [price, setPrice] = useState("");
  const [share, setShare] = useState("25");
  const own = held.find((h) => h.coin.contract === contract) ?? held[0];
  const usd = readNumber(price);
  const percent = readNumber(share.replace("%", ""));
  const isPrice = usd > own.priceUsd;
  const isShare = percent > 0 && percent <= 100;
  const amount = (own.amount * percent) / 100;
  const add = useMutation({
    mutationFn: () => api<Answer>(KEY, "POST", { contract: own.coin.contract, price: usd, amount }),
    onSuccess: (answer) => {
      queryClient.setQueryData([KEY], answer);
      setPrice("");
    },
  });
  return (
    <Panel title={tr("Add a price")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isPrice && isShare) add.mutate();
        }}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={id} className={askLabel}>
              {tr("Coin")}
            </label>
            <Select
              id={id}
              className="w-full"
              value={own.coin.contract}
              onChange={(e) => setContract(e.target.value)}
            >
              {held.map(({ coin }) => (
                <option key={coin.contract} value={coin.contract}>
                  {coin.name}
                </option>
              ))}
            </Select>
          </div>
          <NumberField
            label={tr("Sell at, in US dollars")}
            text={price}
            isRight={price === "" || isPrice}
            onType={setPrice}
          />
          <NumberField
            label={tr("How much of it, in %")}
            text={share}
            isRight={isShare}
            onType={setShare}
          />
        </div>
        <p aria-live="polite" className="text-[0.9375rem] text-mute">
          {!isShare
            ? tr("Enter a share from 1 to 100")
            : price !== "" && !isPrice
              ? tr("Choose a price above {0}, what it costs now", formatUsd(own.priceUsd))
              : isPrice
                ? tr(
                    "That is {0} {1}, for {2} at that price.",
                    tr.amount(amount),
                    own.coin.symbol,
                    tr.usd(amount * usd)
                  )
                : tr("It costs {0} now.", formatUsd(own.priceUsd))}
        </p>
        <button
          type="submit"
          disabled={!isPrice || !isShare || add.isPending}
          className={primaryButton}
        >
          {add.isPending ? tr("Saving...") : tr("Add")}
        </button>
      </form>
      {add.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>
        </div>
      )}
    </Panel>
  );
}

function CoinSteps({ steps, own }: { steps: SellStep[]; own: HeldCoin | undefined }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (stepId: string) => api<Answer>(`${KEY}/${stepId}`, "DELETE"),
    onSuccess: (answer) => queryClient.setQueryData([KEY], answer),
  });
  const { contract, name, symbol } = steps[0];
  const sum = sumUp(steps, own?.amount ?? 0);
  return (
    <section aria-labelledby={id} className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <TokenMark contract={contract} coinId={own?.coin.id} className="h-9 w-9" />
        <div className="min-w-0">
          <h2 id={id} className="break-words text-xl font-medium">
            {name}
          </h2>
          {own && (
            <p className="text-[0.9375rem] text-mute">
              {tr("It costs {0} now.", formatUsd(own.priceUsd))}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4">
        <OwnWords contract={contract} />
      </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {steps.map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium tabular-nums">
                {tr("At {0}", tr.dollars(s.price))}{" "}
                {s.toldAt ? (
                  <span className="font-normal text-gain">
                    {tr("Reached on {0}", tr.day(s.toldAt.slice(0, 10)))}
                  </span>
                ) : (
                  own &&
                  s.price > own.priceUsd && (
                    <span className="font-normal text-mute">
                      {tr("{0} from now", formatPercent((s.price / own.priceUsd - 1) * 100))}
                    </span>
                  )
                )}
              </p>
              <p className="text-[0.9375rem] tabular-nums text-mute">
                {tr(
                  "Sell {0} {1} for {2}",
                  tr.amount(s.amount),
                  symbol,
                  tr.usd(s.amount * s.price)
                )}
              </p>
            </div>
            <button
              onClick={() => remove.mutate(s.id)}
              disabled={remove.isPending}
              aria-label={tr("Remove the price {0} for {1}", tr.dollars(s.price), name)}
              className={quietButton}
            >
              {tr("Remove")}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9375rem]">
        {tr("If every price is reached, you get {0}.", tr.usd(sum.usd))}{" "}
        {!sum.isTooMuch && tr("You keep {0} {1}.", tr.amount(sum.left), symbol)}
      </p>
      {sum.isTooMuch && (
        <div className="mt-3">
          <Notice tone="warning">
            {tr(
              "Together this is more {0} than you have. Remove a price, or sell less at one.",
              name
            )}
          </Notice>
        </div>
      )}
      {remove.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(remove.error))}</Notice>
        </div>
      )}
    </section>
  );
}

function Plan({ plan }: { plan: SellPlan }) {
  const tr = useTr();
  const coins = [...new Set(plan.steps.map((s) => s.contract))];
  return (
    <>
      {plan.held.length > 0 ? (
        <AddStep held={plan.held} />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "Add a coin to your portfolio first. Then you can plan at which prices to sell some."
          )}
        </p>
      )}
      {coins.map((contract) => (
        <CoinSteps
          key={contract}
          steps={plan.steps.filter((s) => s.contract === contract)}
          own={plan.held.find((h) => h.coin.contract === contract)}
        />
      ))}
    </>
  );
}

/** At which prices someone wants to sell some of what they have. */
export function SellPlanView() {
  const tr = useTr();
  const { data, error } = useApi<Answer>(KEY);
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Selling plan")}
        subtitle={tr(
          "Write down at which prices you want to sell some, and hear when one is reached."
        )}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : (
        <Plan plan={data.data} />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr.rich(
              "You hear about each price once, in <0>Alerts</0> and on devices with alerts on. Folioheron never sells anything by itself.",
              (s) => (
                <Link href="/alerts" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </li>
          <li>
            {tr("Prices are checked every 15 minutes, so a short jump in between can be missed.")}
          </li>
          <li>
            {tr("Selling can mean paying tax.")}{" "}
            <Link href="/portfolio/sell" className={linkClass}>
              {tr("See what a sale would cost")}
            </Link>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
