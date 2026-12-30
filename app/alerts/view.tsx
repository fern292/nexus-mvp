"use client";

import { useTr } from "@/components/Language";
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
import { FollowedWallets } from "@/components/FollowedWallets";
import { Icon, TokenMark } from "@/components/icons";
import { EmailSwitch } from "@/components/EmailSwitch";
import { PushSwitch } from "@/components/PushSwitch";
import { SummarySwitch } from "@/components/SummarySwitch";
import { SwipeToDelete } from "@/components/SwipeToDelete";
import { describe, isAboutCost, isAboutFee, type Alert, type AlertType } from "@/lib/alert-text";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { DOLLARS } from "@/lib/currency";
import { formatUsd } from "@/lib/format";

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

function AlertRow({ alert }: { alert: Alert }) {
  const tr = useTr();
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
  const isWithoutCost = isAboutCost(alert.type) && alert.paidUsd === null;
  if (!alert.isActive) status = "Paused";
  else if (isWithoutCost) status = "Waiting for a purchase of this coin";
  else if (!alert.armed)
    status = isAboutFee(alert.type)
      ? "Fired, ready again once sending costs more"
      : alert.type.startsWith("TOTAL")
        ? "Fired, ready again once your total moves back"
        : "Fired, ready again once the price moves back";

  return (
    <li className={`${cardClass} p-4`}>
      <div className="flex items-center justify-between gap-4">
        {alert.contract ? (
          <TokenMark contract={alert.contract} className="hidden h-9 w-9 sm:block" />
        ) : (
          <Icon
            name={ICONS[alert.type] ?? "stack"}
            className="hidden h-9 w-9 p-1 text-accent sm:block"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${alert.isActive ? "text-ink" : "text-mute"}`}>
            {tr.any(describe(alert))}
          </p>
          <p className="mt-1 text-sm text-mute">
            {tr(status)}
            {alert.priceUsd !== null &&
              alert.perUsd !== null &&
              tr(
                " · Now at {0}",
                formatUsd(alert.priceUsd, {
                  code: alert.currency ?? DOLLARS.code,
                  perUsd: alert.perUsd,
                })
              )}
            {alert.paidUsd !== null &&
              alert.perUsd !== null &&
              tr(
                " · You paid {0} on average",
                formatUsd(alert.paidUsd, {
                  code: alert.currency ?? DOLLARS.code,
                  perUsd: alert.perUsd,
                })
              )}
            {alert.triggeredAt && tr(" · Last fired {0}", tr.ago(alert.triggeredAt))}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Switch
            checked={alert.isActive}
            label={tr("Watch: {0}", tr.any(describe(alert)))}
            onChange={() => toggle.mutate()}
            disabled={toggle.isPending}
          />
          <button
            onClick={() => remove.mutate()}
            disabled={remove.isPending}
            aria-label={tr("Delete: {0}", tr.any(describe(alert)))}
            className={quietButton}
          >
            {tr("Delete")}
          </button>
        </div>
      </div>
      {error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
        </div>
      )}
    </li>
  );
}

/** For alerts that aren't about one coin. */
const ICONS: Partial<Record<AlertType, "arrive" | "leave" | "clock" | "warning">> = {
  NEW_ASSET: "arrive",
  COINS_LEFT: "leave",
  LONG_TERM: "clock",
  STABLE_SLIP: "warning",
};

const INBOX = "/api/notifications?limit=20";
interface InboxData {
  data: Notification[];
  unreadCount: number;
}

function Inbox() {
  const tr = useTr();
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
          {tr("Notifications")}
          {data && data.unreadCount > 0 && (
            <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-on-accent">
              {tr("{0} new", data.unreadCount)}
            </span>
          )}
        </h2>
        {data && data.unreadCount > 0 && (
          <button
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
            className={linkClass}
          >
            {tr("Mark all read")}
          </button>
        )}
      </div>
      {remove.error && (
        <div className="mb-4">
          <Notice tone="error">{tr.any(errorMessage(remove.error))}</Notice>
        </div>
      )}
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !data ? (
        <Skeleton className="h-32" />
      ) : data.data.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">{tr("When an alert fires, it shows up here.")}</p>
      ) : (
        <ul className="space-y-4">
          {data.data.map((n) => (
            <li key={n.id}>
              <SwipeToDelete
                label={tr("Delete notification: {0}", tr.notice(n.title))}
                onDelete={() => remove.mutate(n)}
              >
                <div className={`border-l-2 pl-3 ${n.read ? "border-edge" : "border-accent"}`}>
                  <p
                    className={`text-[0.9375rem] font-medium ${n.read ? "text-soft" : "text-ink"}`}
                  >
                    {tr.notice(n.title)}
                  </p>
                  <p className="mt-0.5 text-[0.9375rem] text-mute">{tr.notice(n.message)}</p>
                  <p className="mt-0.5 text-sm text-mute">{tr.ago(n.createdAt)}</p>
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
  const tr = useTr();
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
    if (checked === 0) checkMessage = tr("There are no price alerts to check.");
    else if (triggered.length === 0) checkMessage = tr("Checked {0}. Nothing new fired.", checked);
    else checkMessage = tr("Checked {0}. {1} fired.", checked, triggered.length);
    if (unknown > 0) checkMessage += " " + tr("{0} had no price to go by.", unknown);
  }

  return (
    <div className="space-y-6">
      <PageHeader title={tr("Alerts")} subtitle={tr("Hear about it when something moves")}>
        <button
          onClick={() => check.mutate()}
          disabled={check.isPending}
          className={secondaryButton}
        >
          {check.isPending ? tr("Checking...") : tr("Check now")}
        </button>
        <button onClick={() => setAdding(true)} className={primaryButton}>
          <Icon name="plus" />
          {tr("New alert")}
        </button>
      </PageHeader>
      {check.error && <Notice tone="error">{tr.any(errorMessage(check.error))}</Notice>}
      {checkMessage && <Notice tone="info">{checkMessage}</Notice>}
      {adding && (
        <section className={`${cardClass} p-5`}>
          <h2 className="mb-5 text-lg font-semibold text-ink">{tr("New alert")}</h2>
          <AlertForm onClose={() => setAdding(false)} />
        </section>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {error && !data ? (
            <Notice tone="error">{tr.any(error.message)}</Notice>
          ) : !data ? (
            <Skeleton className="h-48" />
          ) : data.data.length === 0 ? (
            <div className={`${cardClass} p-10 text-center`}>
              <Icon name="bell" className="mx-auto h-9 w-9 text-accent" />
              <p className="mt-3 font-semibold text-ink">{tr("No alerts yet")}</p>
              <p className="mt-1 text-[0.9375rem] text-mute">
                {tr("Pick a token and a price, and Folioheron keeps watch for you.")}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {data.data.map((alert) => (
                <AlertRow key={alert.id} alert={alert} />
              ))}
            </ul>
          )}
          <FollowedWallets />
        </div>
        <div className="space-y-6">
          <section
            aria-label={tr("Where alerts reach you")}
            className={`${cardClass} space-y-5 p-5`}
          >
            <PushSwitch />
            <EmailSwitch />
            <SummarySwitch />
          </section>
          <Inbox />
        </div>
      </div>
    </div>
  );
}
