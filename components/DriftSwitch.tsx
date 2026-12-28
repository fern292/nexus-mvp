"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { cardClass, linkClass, Notice, Switch } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { DRIFT_POINTS } from "@/lib/target-mix";

const KEY = "/api/targets/alert";

/** Whether to be told when a coin drifts from the wanted mix. */
export function DriftSwitch() {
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
          <h2 className="font-semibold">Tell me when a coin drifts</h2>
          <p className="mt-1 text-[0.9375rem] text-mute">
            One notification when a coin gets {DRIFT_POINTS} points or more away from what you want.
            It comes in{" "}
            <Link href="/alerts" className={linkClass}>
              Alerts
            </Link>
            , and to devices with alerts on.
          </p>
        </div>
        <Switch
          label="Tell me when a coin drifts"
          checked={isOn}
          onChange={() => change.mutate()}
          disabled={!data || change.isPending}
        />
      </div>
      {change.error && (
        <div className="mt-3">
          <Notice tone="error">{errorMessage(change.error)}</Notice>
        </div>
      )}
    </div>
  );
}
