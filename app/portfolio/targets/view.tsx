"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { DriftSwitch } from "@/components/DriftSwitch";
import { Icon, TokenMark } from "@/components/icons";
import {
  cardClass,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatUsd } from "@/lib/format";
import {
  DRIFT_POINTS,
  hasDrifted,
  type Mix,
  type MixCoin,
  readPercent,
  roundShares,
  toTarget,
} from "@/lib/target-mix";

const KEY = "/api/targets";
const points = (n: number) => `${Number(n.toFixed(1))}%`;

function CoinRow({
  row,
  text,
  totalUsd,
  onChange,
}: {
  row: MixCoin;
  text: string;
  totalUsd: number;
  onChange: (text: string) => void;
}) {
  const { coin, share } = row;
  const target = readPercent(text);
  const move = typeof target === "number" ? toTarget(row, target, totalUsd) : null;
  const isFar = typeof target === "number" && hasDrifted(share, target);
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{coin.name}</p>
        <p className="text-sm tabular-nums text-mute">
          {points(share)} now, {formatUsd(row.valueUsd)}
        </p>
        {move !== null && (
          <p className={`text-sm tabular-nums ${isFar ? "font-medium text-warn" : "text-mute"}`}>
            {Math.abs(move) < 1
              ? "Right on target"
              : `${move > 0 ? "Buy" : "Sell"} ${formatUsd(Math.abs(move))} to get there`}
          </p>
        )}
      </div>
      <label className="flex w-28 shrink-0 items-center gap-2 text-soft">
        <input
          aria-label={`Wanted share of ${coin.name} in percent`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="—"
          value={text}
          aria-invalid={target === null}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} min-w-0 text-right`}
        />
        %
      </label>
    </li>
  );
}

function MixForm({ mix }: { mix: Mix }) {
  const queryClient = useQueryClient();
  const { coins, totalUsd } = mix;
  const saved = () =>
    Object.fromEntries(coins.map((c) => [c.coin.contract, c.target === null ? "" : `${c.target}`]));
  const [texts, setTexts] = useState<Record<string, string>>(saved);
  const textOf = (c: MixCoin) => texts[c.coin.contract] ?? "";
  const targets = coins.map((c) => ({
    contract: c.coin.contract,
    percent: readPercent(textOf(c)),
  }));
  const sum = targets.reduce((total, t) => total + (t.percent ?? 0), 0);
  const isWrong = targets.some((t) => t.percent === null);
  const isTooMuch = sum > 100.01;
  const isChanged = coins.some((c) => (readPercent(textOf(c)) ?? null) !== c.target);
  const far = coins.filter((c) => c.target !== null && hasDrifted(c.share, c.target));

  const save = useMutation({
    mutationFn: () =>
      api<{ data: Mix }>(KEY, "PUT", {
        targets: targets.filter((t) => typeof t.percent === "number"),
      }),
    onSuccess: (answer) => queryClient.setQueryData([KEY], answer),
  });
  return (
    <>
      {far.length > 0 && !isChanged && (
        <Notice tone="warning">
          {far.map((c) => c.coin.name).join(", ")} {far.length === 1 ? "is" : "are"} {DRIFT_POINTS}{" "}
          points or more away from what you want.
        </Notice>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        className={`${cardClass} p-5`}
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Your coins</h2>
          <button
            type="button"
            onClick={() => {
              // To a tenth, as whole percents would tell people to sell their smallest coins.
              const rounded = roundShares(coins.map((c) => c.share * 10));
              setTexts(
                Object.fromEntries(coins.map((c, i) => [c.coin.contract, `${rounded[i] / 10}`]))
              );
            }}
            className={`${linkClass} -my-2 py-2 text-[0.9375rem]`}
          >
            Start from what I have now
          </button>
        </div>
        <ul>
          {coins.map((c) => (
            <CoinRow
              key={c.coin.contract}
              row={c}
              text={textOf(c)}
              totalUsd={totalUsd}
              onChange={(text) => {
                save.reset();
                setTexts((old) => ({ ...old, [c.coin.contract]: text }));
              }}
            />
          ))}
        </ul>
        <p
          role="status"
          className={`border-t border-line pt-4 text-[0.9375rem] ${isTooMuch || isWrong ? "text-warn" : "text-soft"}`}
        >
          {isWrong
            ? "Enter percentages from 0 to 100."
            : isTooMuch
              ? `Together ${points(sum)}. Take off ${points(sum - 100)}.`
              : sum === 0
                ? "Type the share you want each coin to have."
                : sum > 99.99
                  ? "Together 100%."
                  : `Together ${points(sum)}. The other ${points(100 - sum)} is free.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={!isChanged || isWrong || isTooMuch || save.isPending}
            className={primaryButton}
          >
            {save.isPending ? "Saving..." : "Save target mix"}
          </button>
          {isChanged && (
            <button type="button" onClick={() => setTexts(saved())} className={secondaryButton}>
              Undo changes
            </button>
          )}
          {save.isSuccess && !isChanged && (
            <span className="text-[0.9375rem] text-mute">Saved</span>
          )}
        </div>
        {save.error && (
          <div className="mt-3">
            <Notice tone="error">{errorMessage(save.error)}</Notice>
          </div>
        )}
      </form>
      {coins.some((c) => c.target !== null) && <DriftSwitch />}
    </>
  );
}

/** The share someone wants each coin to have, and how far off it is. */
export function TargetsView() {
  const { data, error } = useApi<{ data: Mix }>(KEY);
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        Portfolio
      </Link>
      <PageHeader
        title="Target mix"
        subtitle="The share you want each coin to have, and what it takes to get there."
      />
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : data.data.coins.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          There are no coins with a price in your portfolio yet. Add some first.
        </p>
      ) : (
        <MixForm mix={data.data} />
      )}
      <Panel title="Good to know">
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>This looks at all your portfolios together. Coins without a price are left out.</li>
          <li>Nexus only works it out. It never buys or sells anything.</li>
          <li>Selling can cost fees and taxes, so small differences are often best left alone.</li>
        </ul>
      </Panel>
    </div>
  );
}
