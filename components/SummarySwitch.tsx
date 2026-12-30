"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { linkClass, Notice, Switch } from "@/components/ui";
import { api, errorMessage, useApi } from "@/lib/client-api";

/** A summary of the week every Monday, among the notifications and on devices with alerts on. */
export function SummarySwitch() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data } = useApi<{ data: { isOn: boolean } }>("/api/summary");
  const isOn = data?.data.isOn ?? false;
  const change = useMutation({
    mutationFn: () =>
      api("/api/summary", "PUT", {
        zone: isOn ? null : Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/summary"] }),
  });
  const send = useMutation({
    mutationFn: () => api("/api/summary", "POST", {}),
    onSuccess: () =>
      queryClient.invalidateQueries({
        // The list is asked for with a limit in its address.
        predicate: ({ queryKey }) => String(queryKey[0]).startsWith("/api/notifications"),
      }),
  });
  const error = change.error ?? send.error;
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">{tr("Weekly summary")}</p>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {tr(
              "Every Monday from 9 in the morning: how your coins did, and which moved most. It comes here, and wherever you get your alerts."
            )}{" "}
            <button onClick={() => send.mutate()} disabled={send.isPending} className={linkClass}>
              {send.isPending ? tr("Sending...") : tr("Send me one now")}
            </button>
          </p>
        </div>
        <Switch
          label={tr("Weekly summary")}
          checked={isOn}
          onChange={() => change.mutate()}
          disabled={!data || change.isPending}
        />
      </div>
      {error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
        </div>
      )}
    </div>
  );
}
