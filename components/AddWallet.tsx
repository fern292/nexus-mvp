"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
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

export const keptTokens = (count: number) =>
  count === 0
    ? ""
    : ` The ${count === 1 ? "token" : `${count} tokens`} you typed in ${
        count === 1 ? "is" : "are"
      } kept, and ${count === 1 ? "comes" : "come"} back when you turn sync off.`;

export function AddWalletForm({
  portfolio,
  onDone,
}: {
  portfolio: Portfolio;
  /** Called once a wallet was added without anything to report. */
  onDone?: () => void;
}) {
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
  const offerOwn =
    wallets && !session?.user.isDemo && !inside.has(own) && !known.some((w) => w.address === own);

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        {portfolio.isSynced
          ? "Balances are public, so there is nothing to sign and nothing can be moved."
          : `${portfolio.name} will show what the wallet really holds.${keptTokens(
              portfolio.typedCount
            )} There is nothing to sign, and nothing can be moved.`}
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
              My wallet, {formatAddress(own)}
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
      {session?.user.isDemo ? (
        <p className="text-sm text-gray-400">
          Following other wallets is off in the demo. Connect your own to follow real ones.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit({ address, label });
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            aria-label="Address or ENS name"
            placeholder="0x... or name.eth"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            autoComplete="off"
            spellCheck={false}
            className={`${inputClass} font-mono sm:flex-[2]`}
          />
          <input
            aria-label="Name (optional)"
            placeholder="Name (optional)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={40}
            className={`${inputClass} sm:flex-1`}
          />
          <button type="submit" disabled={add.isPending} className={primaryButton}>
            {add.isPending ? "Adding..." : "Add wallet"}
          </button>
        </form>
      )}
      {add.error && <Notice tone="error">{errorMessage(add.error)}</Notice>}
      {add.data?.sync?.message && <Notice tone="warning">{add.data.sync.message}</Notice>}
    </div>
  );
}
