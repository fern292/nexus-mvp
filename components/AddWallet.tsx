"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Tr } from "@/lib/language";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { walletName } from "@/components/HoldingsTable";
import { inputClass, Notice, primaryButton, secondaryButton } from "@/components/ui";
import { api, errorMessage, useApi, type Portfolio, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";

/** Put a wallet in a portfolio, which starts the portfolio's sync if it was kept by hand. */
export function useAddWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { address: string; portfolioId: string; label?: string }) =>
      api<{ sync: { status: string; message?: string } | null }>("/api/wallets", "POST", body),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export const keptTokens = (tr: Tr, count: number) =>
  count === 0
    ? ""
    : " " +
      (count === 1
        ? tr("The token you typed in is kept, and comes back when you turn sync off.")
        : tr("The {0} tokens you typed in are kept, and come back when you turn sync off.", count));

export function AddWalletForm({
  portfolio,
  onDone,
}: {
  portfolio: Portfolio;
  /** Called once a wallet was added without anything to report. */
  onDone?: () => void;
}) {
  const tr = useTr();
  const { data: session } = useSession();
  const { data: wallets } = useApi<{ data: Wallet[] }>("/api/wallets");
  const [address, setAddress] = useState("");
  const [label, setLabel] = useState("");
  const add = useAddWallet();

  const submit = (body: { address: string; label?: string }) =>
    add.mutate(
      { ...body, portfolioId: portfolio.id },
      {
        onSuccess: ({ sync }) => {
          setAddress("");
          setLabel("");
          if (!sync?.message) onDone?.();
        },
      }
    );

  const inside = new Set(portfolio.wallets.map((w) => w.address));
  const own = session?.user.address.toLowerCase() ?? "";
  const known = (wallets?.data ?? []).filter((w) => !inside.has(w.address));
  const offerOwn = wallets && !inside.has(own) && !known.some((w) => w.address === own);

  return (
    <div className="space-y-3">
      <p className="text-[0.9375rem] text-mute">
        {portfolio.isSynced
          ? tr("Balances are public, so there is nothing to sign and nothing can be moved.")
          : tr(
              "{0} will show what the wallet really holds.{1} There is nothing to sign, and nothing can be moved.",
              portfolio.name,
              keptTokens(tr, portfolio.typedCount)
            )}
      </p>
      {(offerOwn || known.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {offerOwn && (
            <button
              type="button"
              disabled={add.isPending}
              onClick={() => submit({ address: own })}
              className={secondaryButton}
            >
              {tr("My wallet, {0}", formatAddress(own))}
            </button>
          )}
          {known.map((w) => (
            <button
              key={w.id}
              type="button"
              disabled={add.isPending}
              onClick={() => submit({ address: w.address })}
              className={secondaryButton}
            >
              {walletName(w)}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit({ address, label });
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          aria-label={tr("Address or ENS name")}
          placeholder={tr("0x..., name.eth or bc1...")}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          autoComplete="off"
          spellCheck={false}
          className={`${inputClass} font-mono sm:flex-[2]`}
        />
        <input
          aria-label={tr("Name (optional)")}
          placeholder={tr("Name (optional)")}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={40}
          className={`${inputClass} sm:flex-1`}
        />
        <button type="submit" disabled={add.isPending} className={primaryButton}>
          {add.isPending ? tr("Adding...") : tr("Add wallet")}
        </button>
      </form>
      <p className="text-sm text-mute">
        {tr(
          "Works with Ethereum, Bitcoin and Solana. Most Bitcoin wallets use a new address each time, so add every address that holds coins."
        )}
      </p>
      {add.error && <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>}
      {add.data?.sync?.message && <Notice tone="warning">{tr.any(add.data.sync.message)}</Notice>}
    </div>
  );
}
