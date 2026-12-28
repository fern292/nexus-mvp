"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { cardClass, linkClass, Notice, Switch } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { DRIFT_POINTS } from "@/lib/target-mix";

const KEY = "/api/targets/alert";

/** Whether to be told when a coin drifts from the wanted mix. */
export function DriftSwitch() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data } = useApi<{ data: { isOn: boolean } }>(KEY);
  const isOn = data?.data.isOn ?? false;
  const change = useMutation({
    mutationFn: () => api<{ data: { isOn: boolean } }>(KEY, "PUT", { isOn: !isOn }),
    onSuccess: (answer) => queryClient.setQueryData([KEY], answer),
  });
  return (
    <div className={`${cardClass} p-5`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">{tr("Tell me when a coin drifts")}</h2>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {tr.rich(
              "One notification when a coin gets {0} points or more away from what you want. It comes in <1>Alerts</1>, and to devices with alerts on.",
              DRIFT_POINTS,
              (s) => (
                <Link href="/alerts" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </div>
        <Switch
          label={tr("Tell me when a coin drifts")}
          checked={isOn}
          onChange={() => change.mutate()}
          disabled={!data || change.isPending}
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
