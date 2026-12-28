"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTr } from "@/components/Language";
import { Notice, Switch } from "@/components/ui";
import { api, errorMessage, type Wallet } from "@/lib/client-api";

/** Whether Folioheron writes down what this wallet's staked SOL earns, about once a month. */
export function AutoRewards({ wallet }: { wallet: Wallet }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const isOn = wallet.addsRewards === true;
  const change = useMutation({
    mutationFn: () => api(`/api/wallets/${wallet.id}`, "PATCH", { addsRewards: !isOn }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/wallets"] }),
  });
  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">
            {tr("Write down staking rewards every month")}
          </p>
          <p className="mt-1 max-w-prose text-sm text-mute">
            {tr(
              "For SOL you staked from this wallet, starting now. For earlier rewards, press “Find purchases” once."
            )}
          </p>
        </div>
        <Switch
          label={tr("Write down staking rewards every month")}
          checked={isOn}
          onChange={() => change.mutate()}
          disabled={change.isPending}
        />
      </div>
      {change.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(change.error))}</Notice>
        </div>
      )}
    </div>
  );
}
