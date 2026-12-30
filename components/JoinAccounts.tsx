"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTr } from "@/components/Language";
import { Notice, primaryButton, quietButton, Spinner } from "@/components/ui";
import type { JoinOffer } from "@/lib/client-api";
import { useAuth } from "@/lib/wallet";

/** Shown when what someone added to sign in with turns out to open another account of theirs. */
export function JoinAccounts({ offer, onClose }: { offer: JoinOffer; onClose: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { joinAccounts } = useAuth();
  const join = useMutation({
    mutationFn: () => joinAccounts(offer),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  if (join.isSuccess) {
    return (
      <div className="space-y-4">
        <Notice tone="info">{tr("Done. Your two accounts are one now.")}</Notice>
        <button onClick={onClose} className={`${primaryButton} w-full`}>
          {tr("Close")}
        </button>
      </div>
    );
  }
  const { portfolios, wallets, purchases, alerts } = offer.has;
  return (
    <div className="space-y-4">
      <p className="text-soft">
        {offer.kind === "email"
          ? tr("That email address already opens another account. In that one there is:")
          : tr("That wallet already opens another account. In that one there is:")}
      </p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-line p-4">
        {[
          [tr("Portfolios"), portfolios],
          [tr("Wallets"), wallets],
          [tr("Purchases and sales"), purchases],
          [tr("Alerts"), alerts],
        ].map(([name, count]) => (
          <div key={name} className="flex justify-between gap-3">
            <dt className="text-soft">{name}</dt>
            <dd className="font-medium text-ink">{count}</dd>
          </div>
        ))}
      </dl>
      <p className="text-soft">
        {tr(
          "You can join the two. Everything moves to the account you have open now, and the other one is gone. What is in both isn't counted twice."
        )}
      </p>
      <p className="text-soft">
        {tr(
          "If you chose something different in each, such as a goal, what you chose here stays. This can't be undone."
        )}
      </p>
      {offer.drops && (
        <Notice tone="info">
          {offer.kind === "email"
            ? tr("The wallet you sign in to the other account with won't open this one.")
            : tr("The email address you sign in to the other account with won't open this one.")}
        </Notice>
      )}
      {join.error && <Notice tone="error">{tr.any(join.error.message)}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => join.mutate()}
          disabled={join.isPending}
          className={`${primaryButton} flex-1`}
        >
          {join.isPending && <Spinner />}
          {tr("Join my accounts")}
        </button>
        <button onClick={onClose} disabled={join.isPending} className={quietButton}>
          {tr("Keep them apart")}
        </button>
      </div>
    </div>
  );
}
