"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { api, errorMessage, useApi, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { addUpFees, type FeeTotal } from "@/lib/fee-totals";
import type { Fees } from "@/lib/fees";

/** Reading takes a while, so more wallets than this are looked at one by one. */
const MAX_TOGETHER = 4;

const nameOf = (wallet: Wallet) => wallet.label || wallet.ensName || formatAddress(wallet.address);

function Table({
  title,
  first,
  rows,
}: {
  title: string;
  /** What the first column holds. */
  first: string;
  rows: FeeTotal[];
}) {
  const tr = useTr();
  return (
    <Panel title={title}>
      <table className="w-full text-[0.9375rem] tabular-nums">
        <thead className="text-left text-sm text-mute">
          <tr>
            <th className="pb-2 font-normal">{first}</th>
            <th className="pb-2 text-right font-normal">{tr("Transactions")}</th>
            <th className="pb-2 text-right font-normal">{tr("Fees")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, usd, count }) => (
            <tr key={name} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-2 text-left font-medium">
                {name}
              </th>
              <td className="py-2.5 text-right">{count.toLocaleString("en-US")}</td>
              <td className="py-2.5 pl-2 text-right font-medium">
                {usd < 0.005 && !tr.isHidden ? tr("Under a cent") : tr.dollars(usd)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

function Report({ found }: { found: Fees[] }) {
  const tr = useTr();
  const fees = found.flatMap((f) => f.fees);
  if (fees.length === 0) {
    return (
      <Panel title={tr("No fees found")}>
        <p className="text-soft">{tr("These wallets haven't paid for a transaction yet.")}</p>
      </Panel>
    );
  }
  const usd = fees.reduce((sum, f) => sum + f.usd, 0);
  const count = fees.reduce((sum, f) => sum + f.count, 0);
  const month = (name: string) =>
    new Date(`${name}-15T12:00:00Z`).toLocaleDateString(tr.locale, {
      month: "long",
      year: "numeric",
    });
  return (
    <>
      <div className={`${cardClass} p-5 sm:p-6`}>
        <p className="font-medium text-soft">{tr("Fees altogether")}</p>
        <p className="text-3xl font-medium tabular-nums">{tr.dollars(usd)}</p>
        <p className="text-[0.9375rem] text-mute">
          {count === 1
            ? tr("For one transaction, at what the coins were worth that day")
            : tr(
                "For {0} transactions, at what the coins were worth on the day",
                count.toLocaleString("en-US")
              )}
        </p>
      </div>
      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-2">
        <Table title={tr("By network")} first={tr("Network")} rows={addUpFees(fees, "network")} />
        <Table
          title={tr("By month")}
          first={tr("Month")}
          rows={addUpFees(fees, "month").map((row) => ({ ...row, name: month(row.name) }))}
        />
      </div>
    </>
  );
}

function WalletFees({ wallets }: { wallets: Wallet[] }) {
  const tr = useTr();
  const answers = useQueries({
    queries: wallets.map((wallet) => ({
      queryKey: [`/api/wallets/${wallet.id}/fees`],
      queryFn: () => api<{ data: Fees }>(`/api/wallets/${wallet.id}/fees`),
      staleTime: 10 * 60_000,
    })),
  });
  const found = answers.flatMap((a) => a.data?.data ?? []);
  const isReading = answers.some((a) => a.isLoading);
  const since = found
    .flatMap((f) => f.since ?? [])
    .sort()
    .at(-1);
  const unread = [...new Set(found.flatMap((f) => f.unread))];
  return (
    <>
      {isReading && (
        <div role="status" className="space-y-4">
          <p className="text-[0.9375rem] text-soft">
            {tr("Looking through everything your wallets did. This can take up to a minute.")}
          </p>
          <Skeleton className="h-40" />
        </div>
      )}
      {answers.map(
        ({ error }, i) =>
          error && (
            <Notice key={wallets[i].id} tone="error">
              {nameOf(wallets[i])}: {tr.any(errorMessage(error))}
            </Notice>
          )
      )}
      {unread.length > 0 && (
        <Notice tone="info">
          {tr("{0} couldn't be read just now, so some fees are missing.", tr.list(unread))}
        </Notice>
      )}
      {since && (
        <Notice tone="info">
          {tr(
            "There is more than Nexus can read at once. The numbers are only complete since {0}.",
            tr.day(since)
          )}
        </Notice>
      )}
      {!isReading && found.length > 0 && <Report found={found} />}
    </>
  );
}

export function FeesView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const [picked, setPicked] = useState("");
  const wallets = data?.data.filter((w) => w.hasFees) ?? [];
  const canAddUp = wallets.length <= MAX_TOGETHER;
  const chosen = picked || (canAddUp ? "" : wallets[0].id);
  const shown = wallets.filter((w) => !chosen || w.id === chosen);
  return (
    <div className="space-y-4 sm:space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Fees paid")}
        subtitle={tr("What your Ethereum wallets paid the networks for their transactions")}
      >
        {wallets.length > 1 && (
          <Select
            aria-label={tr("Wallet")}
            value={chosen}
            onChange={(e) => setPicked(e.target.value)}
          >
            {canAddUp && <option value="">{tr("All wallets")}</option>}
            {wallets.map((wallet) => (
              <option key={wallet.id} value={wallet.id}>
                {nameOf(wallet)}
              </option>
            ))}
          </Select>
        )}
      </PageHeader>
      {error && !data && <Notice tone="error">{tr.any(error.message)}</Notice>}
      {!data && !error && <Skeleton className="h-60" />}
      {data && wallets.length === 0 && (
        <Panel title={tr("Nothing to show yet")}>
          <p className="text-soft">
            {tr.rich(
              "Nexus looks up fees for Ethereum wallets. Add one under <0>Wallets</0>.",
              (s) => (
                <Link href="/wallets" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </Panel>
      )}
      {wallets.length > 0 && <WalletFees wallets={shown} />}
      {wallets.length > 0 && (
        <p className="max-w-prose text-sm text-mute">
          {tr(
            "A transaction that failed costs a fee too, and those aren't counted here. Neither are fees on Bitcoin and Solana, or what an exchange or app kept for itself."
          )}
        </p>
      )}
    </div>
  );
}
