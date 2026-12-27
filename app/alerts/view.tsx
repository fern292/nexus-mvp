"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  cardClass,
  Notice,
  PageHeader,
  linkClass,
  primaryButton,
  quietButton,
  secondaryButton,
  Skeleton,
  Switch,
} from "@/components/ui";
import { AlertForm } from "@/components/AlertForm";
import { Icon, TokenMark } from "@/components/icons";
import { PushSwitch } from "@/components/PushSwitch";
import { SummarySwitch } from "@/components/SummarySwitch";
import { SwipeToDelete } from "@/components/SwipeToDelete";
import { CHANNELS, describe, type Alert } from "@/lib/alert-text";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatRelativeTime, formatUsd } from "@/lib/format";

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  metadata: { deliveryError?: string } | null;
  createdAt: string;
}

function AlertRow({ alert }: { alert: Alert }) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries();
  const toggle = useMutation({
    mutationFn: () => api(`/api/alerts/${alert.id}`, "PUT", { isActive: !alert.isActive }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => api(`/api/alerts/${alert.id}`, "DELETE"),
    onSuccess: refresh,
  });
  const error = toggle.error ?? remove.error;

  let status = "Watching";
  if (!alert.isActive) status = "Paused";
  else if (!alert.armed) status = "Fired, ready again once the price moves back";

  return (
    <li className={`${cardClass} p-4`}>
      <div className="flex items-center justify-between gap-4">
        {alert.contract ? (
          <TokenMark contract={alert.contract} className="hidden h-9 w-9 sm:block" />
        ) : (
          <Icon name="arrive" className="hidden h-9 w-9 p-1 text-accent sm:block" />
        )}
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${alert.isActive ? "text-ink" : "text-mute"}`}>
            {describe(alert)}
          </p>
          <p className="mt-1 text-sm text-mute">
            {status} · {CHANNELS[alert.channel]}
            {alert.priceUsd !== null && ` · Now at ${formatUsd(alert.priceUsd)}`}
            {alert.triggeredAt && ` · Last fired ${formatRelativeTime(alert.triggeredAt)}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Switch
            checked={alert.isActive}
            label={`Watch: ${describe(alert)}`}
            onChange={() => toggle.mutate()}
            disabled={toggle.isPending}
          />
          <button
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            aria-label={`Delete: ${describe(alert)}`}
            className={quietButton}
          >
            Delete
          </button>
        </div>
      </div>
      {error && (
        <div className="mt-3">
          <Notice tone="error">{errorMessage(error)}</Notice>
        </div>
      )}
    </li>
  );
}

const INBOX = "/api/notifications?limit=20";
interface InboxData {
  data: Notification[];
  unreadCount: number;
}

function Inbox() {
  const queryClient = useQueryClient();
  const heading = useRef<HTMLHeadingElement>(null);
  const { data, error } = useApi<InboxData>(INBOX);
  const remove = useMutation({
    mutationFn: ({ id }: Notification) => api(`/api/notifications/${id}`, "DELETE"),
    // Gone at once. If it couldn't be deleted, reading the list again brings it back.
    onMutate: async (gone) => {
      await queryClient.cancelQueries({ queryKey: [INBOX] });
      queryClient.setQueryData<InboxData>(
        [INBOX],
        (inbox) =>
          inbox && {
            data: inbox.data.filter((n) => n.id !== gone.id),
            unreadCount: inbox.unreadCount - (gone.read ? 0 : 1),
          }
      );
      // The button that had the keyboard is gone with it.
      heading.current?.focus();
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
  const markAll = useMutation({
    mutationFn: () => api("/api/notifications", "PUT", { markAll: true }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  return (
    <section className={`${cardClass} p-5`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 ref={heading} tabIndex={-1} className="font-semibold text-ink outline-none">
          Notifications
          {data && data.unreadCount > 0 && (
            <span className="ml-2 rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-on-accent">
              {data.unreadCount} new
            </span>
          )}
        </h2>
        {data && data.unreadCount > 0 && (
          <button
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
            className={linkClass}
          >
            Mark all read
          </button>
        )}
      </div>
      {remove.error && (
        <div className="mb-4">
          <Notice tone="error">{errorMessage(remove.error)}</Notice>
        </div>
      )}
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-32" />
      ) : data.data.length === 0 ? (
        <p className="text-[15px] text-mute">When an alert fires, it shows up here.</p>
      ) : (
        <ul className="space-y-4">
          {data.data.map((n) => (
            <li key={n.id}>
              <SwipeToDelete
                label={`Delete notification: ${n.title}`}
                onDelete={() => remove.mutate(n)}
              >
                <div className={`border-l-2 pl-3 ${n.read ? "border-edge" : "border-accent"}`}>
                  <p className={`text-[15px] font-medium ${n.read ? "text-soft" : "text-ink"}`}>
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[15px] text-mute">{n.message}</p>
                  {n.metadata?.deliveryError && (
                    <p className="mt-0.5 text-sm text-warn">{n.metadata.deliveryError}</p>
                  )}
                  <p className="mt-0.5 text-sm text-mute">{formatRelativeTime(n.createdAt)}</p>
                </div>
              </SwipeToDelete>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AlertsView() {
  const queryClient = useQueryClient();
  const { data, error } = useApi<{ data: Alert[] }>("/api/alerts");
  const [adding, setAdding] = useState(false);

  const check = useMutation({
    mutationFn: () =>
      api<{ checked: number; triggered: unknown[]; unknown: number }>("/api/alerts/check", "POST"),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  let checkMessage = "";
  if (check.data) {
    const { checked, triggered, unknown } = check.data;
    if (checked === 0) checkMessage = "There are no price alerts to check.";
    else if (triggered.length === 0) checkMessage = `Checked ${checked}. Nothing new fired.`;
    else checkMessage = `Checked ${checked}. ${triggered.length} fired.`;
    if (unknown > 0) checkMessage += ` ${unknown} had no price to go by.`;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Alerts" subtitle="Hear about it when something moves">
        <button
          onClick={() => check.mutate()}
          disabled={check.isPending}
          className={secondaryButton}
        >
          {check.isPending ? "Checking..." : "Check now"}
        </button>
        <button onClick={() => setAdding(true)} className={primaryButton}>
          <Icon name="plus" />
          New alert
        </button>
      </PageHeader>

      {check.error && <Notice tone="error">{errorMessage(check.error)}</Notice>}
      {checkMessage && <Notice tone="info">{checkMessage}</Notice>}
      {adding && (
        <section className={`${cardClass} p-5`}>
          <h2 className="mb-5 text-lg font-semibold text-ink">New alert</h2>
          <AlertForm onClose={() => setAdding(false)} />
        </section>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          {error && !data ? (
            <Notice tone="error">{error.message}</Notice>
          ) : !data ? (
            <Skeleton className="h-48" />
          ) : data.data.length === 0 ? (
            <div className={`${cardClass} p-10 text-center`}>
              <Icon name="bell" className="mx-auto h-9 w-9 text-accent" />
              <p className="mt-3 font-semibold text-ink">No alerts yet</p>
              <p className="mt-1 text-[15px] text-mute">
                Pick a token and a price, and Nexus keeps watch for you.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {data.data.map((alert) => (
                <AlertRow key={alert.id} alert={alert} />
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-6">
          <section
            aria-label="Notifications on this device"
            className={`${cardClass} space-y-5 p-5`}
          >
            <PushSwitch />
            <SummarySwitch />
          </section>
          <Inbox />
        </div>
      </div>
    </div>
  );
}
