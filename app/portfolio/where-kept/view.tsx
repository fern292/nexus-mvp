"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useId } from "react";
import { askLabel } from "@/components/AskFields";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import type { Tr } from "@/lib/language";
import {
  type Keeper,
  KEEPERS,
  type KeptPlace,
  type KeptShare,
  workOutKept,
} from "@/lib/where-kept";

const KEY = "/api/where-kept";
type Answer = { data: KeptPlace[] };

const nameOf = ({ name, network }: Pick<KeptPlace, "name" | "network">, tr: Tr) =>
  name ?? (network ? tr("Wallet on {0}", network) : tr("Wallet"));
/** "Under 1%" for what would otherwise be nothing. */
const percentOf = ({ usd, percent }: KeptShare, tr: Tr) =>
  usd > 0 && percent < 1 ? tr("Under {0}", "1%") : `${Math.round(percent)}%`;

function AnswerCard({ places }: { places: KeptPlace[] }) {
  const tr = useTr();
  const id = useId();
  const kept = workOutKept(places);
  const isUnsaid = places.some((p) => p.keeper === null);
  const isAllUnsaid = places.every((p) => p.keeper === null);
  const parts: Array<[string, KeptShare]> = [
    [tr("At exchanges"), kept.exchange],
    [tr("In your own wallet apps"), kept.app],
    [tr("On your own devices"), kept.device],
    ...(isUnsaid ? [[tr("Not said yet"), kept.unsaid] as [string, KeptShare]] : []),
  ];
  return (
    <section aria-labelledby={id} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 id={id} className="text-xl font-medium">
        {isAllUnsaid
          ? tr("Say below where each is kept")
          : kept.exchanges.length > 0
            ? tr("{0} of what you have is at exchanges", percentOf(kept.exchange, tr))
            : isUnsaid
              ? tr("Nothing at an exchange so far")
              : tr("Nothing at an exchange. You have the keys to all of it.")}
      </h2>
      <dl className="divide-y divide-line">
        {parts.map(([label, share]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-soft">{label}</dt>
            <dd className="text-right tabular-nums">
              {tr.usd(share.usd)}
              <span className="block text-sm text-mute">{percentOf(share, tr)}</span>
            </dd>
          </div>
        ))}
      </dl>
      {kept.exchanges.length > 0 && (
        <div>
          <h3 className="font-medium">{tr("If an exchange failed")}</h3>
          <ul className="mt-1 space-y-1 text-[0.9375rem] text-soft">
            {kept.exchanges.map((e) => (
              <li key={e.id}>
                {tr(
                  "{0}: you could lose {1}, or {2} of what you have.",
                  e.name ?? tr("Wallet"),
                  tr.usd(e.usd),
                  percentOf(e, tr)
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Place({ place }: { place: KeptPlace }) {
  const tr = useTr();
  const id = useId();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (keeper: Keeper | null) => api<Answer>(KEY, "PUT", { id: place.id, keeper }),
    onSuccess: (answer) => queryClient.setQueryData([KEY], answer),
  });
  const coins = place.coins.slice(0, 4).map((c) => c.coin.symbol || c.coin.name);
  return (
    <li className="py-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="min-w-0 break-words font-medium">{nameOf(place, tr)}</h3>
        <p className="tabular-nums">{tr.usd(place.totalUsd)}</p>
      </div>
      <p className="break-words text-sm text-mute">
        {[...coins, ...(place.coins.length > coins.length ? ["…"] : [])].join(", ")}
      </p>
      {place.address && <p className="break-all text-sm text-mute">{place.address}</p>}
      <label htmlFor={id} className={`${askLabel} mt-3`}>
        {tr("Where {0} is kept", nameOf(place, tr))}
      </label>
      <Select
        id={id}
        className="w-full sm:w-96"
        disabled={save.isPending}
        value={save.isPending ? (save.variables ?? "") : (place.keeper ?? "")}
        onChange={(e) => save.mutate((e.target.value || null) as Keeper | null)}
      >
        <option value="">{tr("Not said yet")}</option>
        {(Object.keys(KEEPERS) as Keeper[]).map((k) => (
          <option key={k} value={k}>
            {tr(KEEPERS[k])}
          </option>
        ))}
      </Select>
      {save.error && (
        <div className="mt-2">
          <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>
        </div>
      )}
    </li>
  );
}

/** How much of what someone has is with others, and what would be gone if one of those failed. */
export function WhereKeptView() {
  const tr = useTr();
  const { data, error } = useApi<Answer>(KEY);
  const places = data?.data;
  return (
    <div className="space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Where are my coins kept?")}
        subtitle={tr("How much is at exchanges, and what you'd lose if one failed.")}
      />
      {error && !places ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !places ? (
        <Skeleton className="h-96" />
      ) : places.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("There are no coins here yet. Add a wallet or a coin first.")}
        </p>
      ) : (
        <>
          <AnswerCard places={places} />
          <Panel title={tr("Your wallets and portfolios")}>
            <ul className="divide-y divide-line">
              {places.map((place) => (
                <Place key={place.id} place={place} />
              ))}
            </ul>
          </Panel>
        </>
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "At an exchange, the exchange has the keys. If it fails or closes your account, getting your coins back can take years, and some people get only part of them."
            )}
          </li>
          <li>
            {tr(
              "In a wallet of your own nobody can stop you, but nobody can help you either. Whoever loses the recovery phrase loses the coins."
            )}
          </li>
          <li>
            {tr(
              "Coins at two exchanges in one portfolio count as one. Make a portfolio for each, with the name of the exchange, to see them apart."
            )}
          </li>
        </ul>
        <Link href={FAMILY_SHEET} className={`${linkClass} mt-3 inline-block`}>
          {tr("A sheet for your family")}
        </Link>
      </Panel>
    </div>
  );
}
