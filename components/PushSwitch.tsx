"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Notice, Switch } from "@/components/ui";
import { api, errorMessage } from "@/lib/client-api";
import {
  chooseShowsAmounts,
  type PushInfo,
  type PushState,
  readPushState,
  readShowsAmounts,
  switchPushOff,
  switchPushOn,
} from "@/lib/push-client";

const KEY = ["/api/push"];

const EXPLANATIONS: Record<PushState, string> = {
  on: "Alerts show up on this device, also while Folioheron is closed.",
  off: "Get a notification when an alert fires, also while Folioheron is closed.",
  blocked:
    "Notifications from Folioheron are blocked in this browser. Allow them in its settings for this site, then open this page again.",
  "needs-home-screen":
    "On an iPhone or iPad, first put Folioheron on your home screen: press Share, then Add to Home Screen. Then open Folioheron from there and come back to this switch.",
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
      const [state, showsAmounts] = await Promise.all([
        readPushState(info),
        readShowsAmounts(info),
      ]);
      return { info, state, showsAmounts };
    },
  });
  const change = useMutation({
    mutationFn: async () => {
      if (!data) return;
      await (data.state === "on" ? switchPushOff() : switchPushOn(data.info));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
  const cover = useMutation({
    mutationFn: () => chooseShowsAmounts(!data?.showsAmounts),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
  const failure = change.error ?? cover.error ?? (data ? null : error);
  const canSwitch = data?.state === "on" || data?.state === "off";
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">{tr("Alerts on this device")}</p>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {change.isPending
              ? tr("Your browser may ask whether Folioheron can send notifications.")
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
      {data?.state === "on" && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[0.9375rem] font-medium text-soft">
              {tr("Show amounts in notifications")}
            </p>
            <p className="mt-1 text-[0.9375rem] text-mute">
              {data.showsAmounts
                ? tr("Anyone who sees your lock screen can read what you have.")
                : tr(
                    "What you have is covered, so nobody can read it on your lock screen. Prices stay, and Folioheron itself shows everything."
                  )}
            </p>
          </div>
          <Switch
            label={tr("Show amounts in notifications")}
            checked={data.showsAmounts}
            onChange={() => cover.mutate()}
            disabled={cover.isPending || change.isPending}
          />
        </div>
      )}
      {failure && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(failure))}</Notice>
        </div>
      )}
    </div>
  );
}
