"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Notice, Switch } from "@/components/ui";
import { api, errorMessage } from "@/lib/client-api";
import {
  type PushInfo,
  type PushState,
  readPushState,
  switchPushOff,
  switchPushOn,
} from "@/lib/push-client";

const KEY = ["/api/push"];

const EXPLANATIONS: Record<PushState, string> = {
  on: "Alerts show up on this device, also while Nexus is closed.",
  off: "Get a notification when an alert fires, also while Nexus is closed.",
  blocked:
    "Notifications from Nexus are blocked in this browser. Allow them in its settings for this site, then open this page again.",
  "needs-home-screen":
    "On an iPhone or iPad, first put Nexus on your home screen: press Share, then Add to Home Screen. Then open Nexus from there and come back to this switch.",
  impossible:
    "This browser can't show them. It works in Chrome, Edge, Firefox and Safari, outside private windows.",
};

/** Alerts as notifications on the phone or computer someone is using. */
export function PushSwitch() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data, error } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data: info } = await api<{ data: PushInfo }>("/api/push");
      return { info, state: await readPushState(info) };
    },
  });
  const change = useMutation({
    mutationFn: async () => {
      if (!data) return;
      await (data.state === "on" ? switchPushOff() : switchPushOn(data.info));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
  const failure = change.error ?? (data ? null : error);
  const canSwitch = data?.state === "on" || data?.state === "off";
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">{tr("Alerts on this device")}</p>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {change.isPending
              ? tr("Your browser may ask whether Nexus can send notifications.")
              : tr(EXPLANATIONS[data?.state ?? "off"])}
          </p>
        </div>
        {(!data || canSwitch) && (
          <Switch
            label={tr("Alerts on this device")}
            checked={data?.state === "on"}
            onChange={() => change.mutate()}
            disabled={!data || change.isPending}
          />
        )}
      </div>
      {failure && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(failure))}</Notice>
        </div>
      )}
    </div>
  );
}
