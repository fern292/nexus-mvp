"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTr } from "@/components/Language";
import { Notice, Switch } from "@/components/ui";
import { api, errorMessage, type Wallet } from "@/lib/client-api";

function WalletSwitch({
  wallet,
  field,
  title,
  text,
}: {
  wallet: Wallet;
  field: "addsRewards" | "writesSwaps";
  title: string;
  text: string;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const isOn = wallet[field] === true;
  const change = useMutation({
    mutationFn: () => api(`/api/wallets/${wallet.id}`, "PATCH", { [field]: !isOn }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/wallets"] }),
  });
  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">{title}</p>
          <p className="mt-1 max-w-prose text-sm text-mute">{text}</p>
        </div>
        <Switch
          label={title}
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

/** What Folioheron writes down by itself for this wallet, as far as there is any of it. */
export function WalletSwitches({ wallet }: { wallet: Wallet }) {
  const tr = useTr();
  return (
    <>
      {wallet.writesSwaps !== null && (
        <WalletSwitch
          wallet={wallet}
          field="writesSwaps"
          title={tr("Write down swaps every day")}
          text={tr(
            "Coins you trade for others in this wallet, starting today. For earlier ones, press “Find purchases” once. Coins you send or receive aren't trades, so they are left out."
          )}
        />
      )}
      {wallet.addsRewards !== null && (
        <WalletSwitch
          wallet={wallet}
          field="addsRewards"
          title={tr("Write down staking rewards every month")}
          text={tr(
            "For SOL you staked from this wallet, starting now. For earlier rewards, press “Find purchases” once."
          )}
        />
      )}
    </>
  );
}
