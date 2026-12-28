"use client";

import { useTr } from "@/components/Language";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useState } from "react";
import { PlanChart } from "@/components/charts";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { Select } from "@/components/PortfolioPicker";
import { TokenPicker } from "@/components/TokenSearch";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  quietButton,
  Skeleton,
} from "@/components/ui";
import { EVERY, type Every, type PlanResult, YEARS } from "@/lib/buying-plan";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatGain, formatPercent } from "@/lib/format";

const KEY = "/api/plans";

interface Plan {
  id: string;
  contract: string;
  name: string;
  usd: number;
  every: Every;
  nextAt: string;
}
type Plans = { data: Plan[] };

const labelClass = "mb-2 block text-[0.9375rem] font-medium text-soft";

/** Tomorrow where the visitor is, as 2026-03-14. */
function tomorrow() {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
}

function Outcome({ result, name }: { result: PlanResult; name: string }) {
  const tr = useTr();
  const { since, times, paidUsd, worthUsd, onceUsd, points } = result;
  const gain = worthUsd - paidUsd;
  const facts = [
    [tr("You would have paid"), tr.price(paidUsd), tr("{0} times", times)],
    [tr("Worth now"), tr.price(worthUsd), formatPercent((worthUsd / paidUsd - 1) * 100)],
    [
      tr("All at once on the first day"),
      tr.price(onceUsd),
      formatPercent((onceUsd / paidUsd - 1) * 100),
    ],
  ];
  return (
    <section className={`${cardClass} space-y-5 p-5`}>
      <div>
        <h2 className="text-2xl font-semibold">
          <Change percent={gain} text={formatGain(gain, tr.currency)} />
        </h2>
        <p className="text-[0.9375rem] text-mute">
          {tr("from buying {0} regularly since {1}", name, tr.day(since))}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map(([label, value, note]) => (
          <div key={label}>
            <dt className="text-[0.9375rem] text-mute">{label}</dt>
            <dd className="text-xl font-medium tabular-nums">
              {value}
              <span className="block text-sm font-normal text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {points.length > 2 && <PlanChart points={points} />}
      <p className="text-sm text-mute">
        {tr(
          "This is what happened in the past, without fees and taxes. It says nothing about what comes next."
        )}
      </p>
    </section>
  );
}

function Reminders({ plan }: { plan: { contract: string; usd: string; every: Every } }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const [day, setDay] = useState(tomorrow);
  const { data, error } = useApi<Plans>(KEY);
  const onSuccess = (answer: Plans) => queryClient.setQueryData([KEY], answer);
  const add = useMutation({
    mutationFn: () => {
      const at = new Date(`${day}T09:00:00`);
      return api<Plans>(KEY, "POST", {
        ...plan,
        startsAt: Number.isNaN(at.getTime()) ? null : at.toISOString(),
      });
    },
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: (planId: string) => api<Plans>(`${KEY}/${planId}`, "DELETE"),
    onSuccess,
  });
  const failure = add.error ?? remove.error ?? (data ? null : error);
  return (
    <Panel title={tr("Remind me")}>
      <p className="mb-4 text-[0.9375rem] text-mute">
        {tr.rich(
          "Folioheron can remind you of the plan above, at 9 in the morning. It comes in <0>Alerts</0>, and to devices with alerts on. Folioheron never buys anything by itself.",
          (s) => (
            <Link href="/alerts" className={linkClass}>
              {s}
            </Link>
          )
        )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate();
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <div>
          <label htmlFor={`${id}-day`} className={labelClass}>
            {tr("First reminder")}
          </label>
          <input
            id={`${id}-day`}
            type="date"
            required
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={add.isPending} className={primaryButton}>
          {add.isPending ? tr("Saving...") : tr("Remind me")}
        </button>
      </form>
      {failure && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(failure))}</Notice>
        </div>
      )}
      {data && data.data.length > 0 && (
        <ul className="mt-5 border-t border-line">
          {data.data.map((p) => (
            <li key={p.id} className="flex items-center gap-3 border-b border-line py-3">
              <TokenMark contract={p.contract} />
              <div className="min-w-0 flex-1 text-[0.9375rem]">
                <p className="font-medium">
                  {tr("{0} of {1}, {2}", tr.usd(p.usd), p.name, tr(EVERY[p.every]))}
                </p>
                <p className="text-sm text-mute">
                  {tr(
                    "Next on {0}",
                    new Date(p.nextAt).toLocaleDateString(tr.locale, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  )}
                </p>
              </div>
              <button
                onClick={() => remove.mutate(p.id)}
                disabled={remove.isPending}
                aria-label={tr("Stop the reminder for {0}", p.name)}
                className={quietButton}
              >
                {tr("Stop")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** What buying a coin for the same amount again and again would have made, and a reminder to. */
export function PlanView({ start }: { start: string }) {
  const tr = useTr();
  const id = useId();
  const [contract, setContract] = useState(start);
  const [usd, setUsd] = useState("50");
  const [every, setEvery] = useState<Every>("week");
  const [years, setYears] = useState(3);
  const [isPicking, setPicking] = useState(false);

  const amount = Number(usd.replace(/[$,\s]/g, ""));
  const isAmount = amount >= 1 && amount <= 1e9;
  const path = `${KEY}/result?${new URLSearchParams({
    contract,
    usd: String(amount),
    every,
    years: String(years),
  })}`;
  const { data, error, isPlaceholderData } = useQuery({
    queryKey: [path],
    queryFn: () => api<{ data: { name: string; result: PlanResult | null } }>(path),
    enabled: isAmount,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
  const name = data?.data.name ?? "";
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Buying regularly")}
        subtitle={tr("What if you had bought a coin for the same amount, again and again?")}
      />
      <section
        aria-label={tr("The plan")}
        className={`${cardClass} grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4`}
      >
        <div>
          <span id={`${id}-coin`} className={labelClass}>
            {tr("Coin")}
          </span>
          <button
            onClick={() => setPicking(true)}
            aria-describedby={`${id}-coin`}
            className={`${inputClass} flex items-center gap-2 text-left`}
          >
            <TokenMark contract={contract} className="h-6 w-6" />
            <span className="min-w-0 flex-1 truncate">{name || "…"}</span>
            <span className="text-accent">{tr("Change")}</span>
          </button>
        </div>
        <div>
          <label htmlFor={`${id}-usd`} className={labelClass}>
            {tr("Amount in US dollars")}
          </label>
          <input
            id={`${id}-usd`}
            inputMode="decimal"
            autoComplete="off"
            value={usd}
            aria-invalid={!isAmount}
            onChange={(e) => setUsd(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${id}-every`} className={labelClass}>
            {tr("How often")}
          </label>
          <Select
            className="w-full"
            id={`${id}-every`}
            value={every}
            onChange={(e) => setEvery(e.target.value as Every)}
          >
            {(Object.keys(EVERY) as Every[]).map((key) => (
              <option key={key} value={key}>
                {tr(EVERY[key])}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor={`${id}-years`} className={labelClass}>
            {tr("For how long")}
          </label>
          <Select
            className="w-full"
            id={`${id}-years`}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          >
            {YEARS.map((n) => (
              <option key={n} value={n}>
                {n === 1 ? tr("The last year") : tr("The last {0} years", n)}
              </option>
            ))}
          </Select>
        </div>
      </section>
      {!isAmount ? (
        <Notice tone="warning">{tr("Enter an amount of at least $1")}</Notice>
      ) : error && (!data || isPlaceholderData) ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data || isPlaceholderData ? (
        <Skeleton className="h-96" />
      ) : data.data.result ? (
        <Outcome result={data.data.result} name={name} />
      ) : (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("Nobody recorded prices for this coin in that time.")}
        </p>
      )}
      <Reminders plan={{ contract, usd, every }} />
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <TokenPicker
            label={tr("Find a coin")}
            onPick={(token) => {
              setContract(token.contract);
              setPicking(false);
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
