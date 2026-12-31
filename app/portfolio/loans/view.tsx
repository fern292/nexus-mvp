"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { TokenPicker } from "@/components/TokenSearch";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  quietButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import { isAmount } from "@/lib/had-bought";
import {
  isLimit,
  LOAN,
  type SavedLoan,
  USUAL_LIMIT,
  USUAL_WARN_AT,
  WARN_AT,
  workOutLoan,
} from "@/lib/loan";
import { plainNumber } from "@/lib/profit";
import { readNumber } from "@/lib/typed-number";

const KEY = "/api/loans";
type Answer = { data: SavedLoan[] };
/** With one digit after the point, unless that is a zero. */
const percent = (n: number) => `${Number(n.toFixed(1))}%`;

/** For a new loan, or to change one that is there. */
function LoanForm({ loan, onDone }: { loan?: SavedLoan; onDone?: () => void }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const [coin, setCoin] = useState<Pick<SavedLoan, "contract" | "name"> | null>(loan ?? null);
  const [isPicking, setPicking] = useState(false);
  const [coins, setCoins] = useState(loan ? plainNumber(loan.coins) : "");
  const [amount, setAmount] = useState(loan ? plainNumber(loan.amount) : "");
  const [limit, setLimit] = useState(plainNumber(loan?.limit ?? USUAL_LIMIT));
  const [warnAt, setWarnAt] = useState(loan?.warnAt ?? USUAL_WARN_AT);
  const typed = {
    coins: readNumber(coins),
    amount: readNumber(amount),
    limit: readNumber(limit.replace("%", "")),
    warnAt,
  };
  const isRight = {
    coins: isAmount(typed.coins),
    amount: isAmount(typed.amount),
    limit: isLimit(typed.limit),
  };
  const isReady = coin !== null && isRight.coins && isRight.amount && isRight.limit;
  const save = useMutation({
    mutationFn: () =>
      loan
        ? api<Answer>(`${KEY}/${loan.id}`, "PUT", typed)
        : api<Answer>(KEY, "POST", { ...typed, contract: coin?.contract }),
    onSuccess: (answer) => {
      queryClient.setQueryData([KEY], answer);
      if (onDone) return onDone();
      setCoin(null);
      setCoins("");
      setAmount("");
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (isReady) save.mutate();
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {!loan && (
          <div>
            <span id={`${id}-coin`} className={askLabel}>
              {tr("Coin you put up")}
            </span>
            <button
              type="button"
              onClick={() => setPicking(true)}
              aria-describedby={`${id}-coin`}
              className={`${inputClass} flex items-center gap-2 text-left`}
            >
              {coin && <TokenMark contract={coin.contract} className="h-6 w-6" />}
              <span className="min-w-0 flex-1 truncate">{coin?.name ?? tr("Choose a coin")}</span>
              {coin && <span className="text-accent">{tr("Change")}</span>}
            </button>
          </div>
        )}
        <NumberField
          label={tr("How many you put up")}
          text={coins}
          isRight={coins === "" || isRight.coins}
          onType={setCoins}
        />
        <NumberField
          label={tr("What you owe, in US dollars")}
          text={amount}
          isRight={amount === "" || isRight.amount}
          onType={setAmount}
        />
        <NumberField
          label={tr("The lender sells at, in %")}
          text={limit}
          isRight={isRight.limit}
          onType={setLimit}
        />
        <div>
          <label htmlFor={`${id}-warn`} className={askLabel}>
            {tr("Warn me when the price can only fall")}
          </label>
          <Select
            id={`${id}-warn`}
            className="w-full"
            value={warnAt}
            onChange={(e) => setWarnAt(Number(e.target.value))}
          >
            {WARN_AT.map((n) => (
              <option key={n} value={n}>
                {tr("{0} more", `${n}%`)}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
      <button type="submit" disabled={!isReady || save.isPending} className={primaryButton}>
        {save.isPending ? tr("Saving...") : loan ? tr("Save") : tr("Watch this loan")}
      </button>
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <TokenPicker
            label={tr("Find a coin")}
            onPick={(token) => {
              setCoin(token);
              setPicking(false);
            }}
          />
        </Dialog>
      )}
    </form>
  );
}

function LoanCard({ loan }: { loan: SavedLoan }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const [isChanging, setChanging] = useState(false);
  const remove = useMutation({
    mutationFn: () => api<Answer>(`${KEY}/${loan.id}`, "DELETE"),
    onSuccess: (answer) => queryClient.setQueryData([KEY], answer),
  });
  const { name, symbol, priceUsd, warnAt } = loan;
  const now = priceUsd ? workOutLoan({ ...loan, price: priceUsd }) : null;
  return (
    <section aria-labelledby={id} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <div className="flex items-start gap-3">
        <TokenMark contract={loan.contract} className="h-9 w-9" />
        <div className="min-w-0 flex-1">
          <h2 id={id} className="break-words text-xl font-medium">
            {name}
          </h2>
          <p className="text-[0.9375rem] text-mute">
            {tr("{0} borrowed against {1} {2}", tr.usd(loan.amount), tr.amount(loan.coins), symbol)}
          </p>
        </div>
      </div>
      {!now ? (
        <Notice tone="warning">
          {tr("The price of this coin isn't known just now, so nobody can say how close it is.")}
        </Notice>
      ) : now.room <= 0 ? (
        <Notice tone="error">
          {tr("The lender can sell your coins now. Check with your lender right away.")}
        </Notice>
      ) : (
        <div>
          <p className={`text-2xl font-semibold ${now.room <= warnAt ? "text-warn" : ""}`}>
            {tr("The price can fall {0} more", percent(now.room))}
          </p>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {now.room <= warnAt
              ? tr("This is close. Paying some back or adding coins gives you more room.")
              : tr("You get a warning once that is {0} or less.", `${warnAt}%`)}
          </p>
        </div>
      )}
      {now && (
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            [tr("Price now"), formatUsd(priceUsd)],
            [tr("The lender sells at"), tr.usd(now.soldAt)],
            [tr("Your loan is now"), tr("{0} of what they are worth", percent(now.level))],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[0.9375rem] text-mute">{label}</dt>
              <dd className="break-words text-lg font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {remove.error && <Notice tone="error">{tr.any(errorMessage(remove.error))}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setChanging(true)}
          aria-label={tr("Change the {0} loan", name)}
          className={quietButton}
        >
          {tr("Change")}
        </button>
        <button
          onClick={() => remove.mutate()}
          disabled={remove.isPending}
          aria-label={tr("Stop watching the {0} loan", name)}
          className={quietButton}
        >
          {tr("Remove")}
        </button>
      </div>
      {isChanging && (
        <Dialog title={tr("Change the {0} loan", name)} onClose={() => setChanging(false)}>
          <LoanForm loan={loan} onDone={() => setChanging(false)} />
        </Dialog>
      )}
    </section>
  );
}

/** Loans against coins, and how close each lender is to selling them. */
export function LoansView() {
  const tr = useTr();
  const { data, error } = useApi<Answer>(KEY);
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Loan watch")}
        subtitle={tr("Save a loan and get a warning before the lender would sell your coins.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          {data.data.map((loan) => (
            <LoanCard key={loan.id} loan={loan} />
          ))}
          <Panel title={tr("Add a loan")}>
            <LoanForm />
          </Panel>
        </>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr.rich(
              "Warnings come in <0>Alerts</0>, and to devices with alerts on. Prices are checked every 15 minutes.",
              (s) => (
                <Link href="/alerts" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </li>
          <li>
            {tr(
              "In a crash, prices can fall faster than a warning reaches you. Don't rely on Folioheron alone."
            )}
          </li>
          <li>
            {tr(
              "Interest makes the loan larger every day. Change what you owe here now and then, or the warning comes too late."
            )}
          </li>
          <li>
            <Link href={LOAN} className={linkClass}>
              {tr("Try other numbers in the loan calculator")}
            </Link>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
