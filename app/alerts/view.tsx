"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useState } from "react";
import {
  cardClass,
  inputClass,
  Notice,
  PageHeader,
  linkClass,
  primaryButton,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { Select } from "@/components/PortfolioPicker";
import { Icon, TokenMark } from "@/components/icons";
import { api, errorMessage, useApi } from "@/lib/client-api";
import { formatAddress, formatRelativeTime, formatUsd } from "@/lib/format";

type AlertType = "PRICE_ABOVE" | "PRICE_BELOW" | "NEW_ASSET" | "VALUE_DROP";
type Channel = "INAPP" | "EMAIL" | "DISCORD";

interface Alert {
  id: string;
  type: AlertType;
  threshold: string | null;
  channel: Channel;
  isActive: boolean;
  armed: boolean;
  triggeredAt: string | null;
  asset: {
    contract: string;
    name: string | null;
    symbol: string | null;
    priceUsd: number | null;
  } | null;
}

/** A token held anywhere. One alert covers it in every portfolio. */
interface WatchableToken {
  id: string;
  contract: string;
  name: string | null;
  symbol: string | null;
  priceUsd: number | null;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  metadata: { deliveryError?: string } | null;
  createdAt: string;
}

interface Settings {
  emailAvailable: boolean;
  email: string | null;
  hasDiscord: boolean;
}

const TYPES: Array<{ value: AlertType; label: string; description: string }> = [
  { value: "PRICE_ABOVE", label: "Price goes above", description: "When a token reaches a price" },
  { value: "PRICE_BELOW", label: "Price goes below", description: "When a token falls to a price" },
  { value: "VALUE_DROP", label: "24-hour drop", description: "When a token falls by a percentage" },
  { value: "NEW_ASSET", label: "New token", description: "When one arrives in a synced wallet" },
];

const CHANNELS: Record<Channel, string> = {
  INAPP: "In the app",
  EMAIL: "Email",
  DISCORD: "Discord",
};

function describe(alert: Alert): string {
  const name = alert.asset?.name || alert.asset?.symbol || "This token";
  switch (alert.type) {
    case "PRICE_ABOVE":
      return `${name} goes above ${formatUsd(Number(alert.threshold))}`;
    case "PRICE_BELOW":
      return `${name} goes below ${formatUsd(Number(alert.threshold))}`;
    case "VALUE_DROP":
      return `${name} drops ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "NEW_ASSET":
      return "A new token arrives in a synced wallet";
  }
}

function NewAlertForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: assets } = useApi<{ data: WatchableToken[] }>("/api/alerts/tokens");
  const { data: settings } = useApi<Settings>("/api/settings");
  const [type, setType] = useState<AlertType>("PRICE_ABOVE");
  const [assetId, setAssetId] = useState("");
  const [threshold, setThreshold] = useState("");
  const [channel, setChannel] = useState<Channel>("INAPP");

  const create = useMutation({
    mutationFn: () => api("/api/alerts", "POST", { type, assetId, threshold, channel }),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onClose();
    },
  });

  const available: Record<Channel, boolean> = {
    INAPP: true,
    EMAIL: Boolean(settings?.email),
    DISCORD: Boolean(settings?.hasDiscord),
  };
  const asset = assets?.data.find((a) => a.id === assetId);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate();
      }}
      className={`${cardClass} space-y-5 p-5`}
    >
      <h2 className="text-lg font-semibold text-ink">New alert</h2>

      <fieldset>
        <legend className="mb-2 text-[15px] font-medium text-soft">Tell me when</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={type === t.value}
              onClick={() => {
                setType(t.value);
                setThreshold("");
              }}
              className={`rounded-xl border p-3 text-left text-[15px] transition-colors ${
                type === t.value
                  ? "border-accent bg-raised text-ink"
                  : "border-edge text-soft hover:border-ink"
              }`}
            >
              <span className="block font-medium">{t.label}</span>
              <span className="mt-0.5 block text-sm text-mute">{t.description}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {type !== "NEW_ASSET" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="alert-token" className="block text-[15px] font-medium text-soft">
              Token
            </label>
            <Select
              id="alert-token"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              required
              className="mt-2 w-full"
            >
              <option value="">Pick a token</option>
              {assets?.data.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name || a.symbol} ({a.symbol || formatAddress(a.contract)})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="alert-threshold" className="block text-[15px] font-medium text-soft">
              {type === "VALUE_DROP" ? "Drop in percent" : "Price in dollars"}
            </label>
            <input
              id="alert-threshold"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              max={type === "VALUE_DROP" ? 100 : undefined}
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder={type === "VALUE_DROP" ? "10" : ""}
              required={type !== "VALUE_DROP"}
              className={`${inputClass} mt-2`}
            />
            {asset && type !== "VALUE_DROP" && (
              <p className="mt-1 text-sm text-mute">Now at {formatUsd(asset.priceUsd)}</p>
            )}
          </div>
        </div>
      )}

      <fieldset>
        <legend className="mb-2 text-[15px] font-medium text-soft">Send it to</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CHANNELS) as Channel[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={channel === c}
              disabled={!available[c]}
              onClick={() => setChannel(c)}
              className={`rounded-xl border px-4 py-2 text-[15px] transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                channel === c
                  ? "border-accent bg-raised text-ink"
                  : "border-edge text-soft hover:border-ink"
              }`}
            >
              {CHANNELS[c]}
            </button>
          ))}
        </div>
        {(!available.EMAIL || !available.DISCORD) && (
          <p className="mt-2 text-sm text-mute">
            {session?.user.isDemo
              ? "The demo only sends alerts in the app."
              : "Set up email or Discord below to use them here. Every alert also shows in the app."}
          </p>
        )}
      </fieldset>

      {create.error && <Notice tone="error">{errorMessage(create.error)}</Notice>}
      <div className="flex gap-2">
        <button type="submit" disabled={create.isPending} className={primaryButton}>
          {create.isPending ? "Creating..." : "Create alert"}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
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
        {alert.asset ? (
          <TokenMark contract={alert.asset.contract} className="hidden h-9 w-9 sm:block" />
        ) : (
          <Icon name="arrive" className="hidden h-9 w-9 p-1 text-accent sm:block" />
        )}
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${alert.isActive ? "text-ink" : "text-mute"}`}>
            {describe(alert)}
          </p>
          <p className="mt-1 text-sm text-mute">
            {status} · {CHANNELS[alert.channel]}
            {alert.asset?.priceUsd != null && ` · Now at ${formatUsd(alert.asset.priceUsd)}`}
            {alert.triggeredAt && ` · Last fired ${formatRelativeTime(alert.triggeredAt)}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            role="switch"
            aria-checked={alert.isActive}
            aria-label={`Watch: ${describe(alert)}`}
            onClick={() => toggle.mutate()}
            disabled={toggle.isPending}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              alert.isActive ? "bg-accent" : "bg-edge"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full transition-transform ${
                alert.isActive ? "translate-x-5 bg-on-accent" : "translate-x-0 bg-rail"
              }`}
            />
          </button>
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

function Inbox() {
  const queryClient = useQueryClient();
  const { data, error } = useApi<{ data: Notification[]; unreadCount: number }>(
    "/api/notifications?limit=20"
  );
  const markAll = useMutation({
    mutationFn: () => api("/api/notifications", "PUT", { markAll: true }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  return (
    <section className={`${cardClass} p-5`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-ink">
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
      {error && !data ? (
        <Notice tone="error">{error.message}</Notice>
      ) : !data ? (
        <Skeleton className="h-32" />
      ) : data.data.length === 0 ? (
        <p className="text-[15px] text-mute">When an alert fires, it shows up here.</p>
      ) : (
        <ul className="space-y-4">
          {data.data.map((n) => (
            <li
              key={n.id}
              className={`border-l-2 pl-3 ${n.read ? "border-edge" : "border-accent"}`}
            >
              <p className={`text-[15px] font-medium ${n.read ? "text-soft" : "text-ink"}`}>
                {n.title}
              </p>
              <p className="mt-0.5 text-[15px] text-mute">{n.message}</p>
              {n.metadata?.deliveryError && (
                <p className="mt-0.5 text-sm text-warn">{n.metadata.deliveryError}</p>
              )}
              <p className="mt-0.5 text-sm text-mute">{formatRelativeTime(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DeliverySettings() {
  const queryClient = useQueryClient();
  const { data, error } = useApi<Settings>("/api/settings");
  const [email, setEmail] = useState("");
  const [webhook, setWebhook] = useState("");

  const save = useMutation({
    mutationFn: (body: { email: string } | { discordWebhookUrl: string }) =>
      api<{ status: "saved" | "confirmation-sent" }>("/api/settings", "PUT", body),
    onSuccess: async () => {
      setEmail("");
      setWebhook("");
      await queryClient.invalidateQueries();
    },
  });

  if (error && !data) return <Notice tone="error">{error.message}</Notice>;
  if (!data) return <Skeleton className="h-48" />;
  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      <h2 className="font-semibold text-ink">Where alerts can go</h2>

      <div>
        <p className="text-[15px] font-medium text-soft">Email</p>
        {data.email ? (
          <div className="mt-1 flex items-center justify-between gap-3 text-[15px]">
            <span className="truncate text-ink">{data.email}</span>
            <button onClick={() => save.mutate({ email: "" })} className={quietButton}>
              Remove
            </button>
          </div>
        ) : data.emailAvailable ? (
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate({ email });
            }}
          >
            <input
              type="email"
              aria-label="Email address"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
            <button type="submit" disabled={save.isPending} className={secondaryButton}>
              Confirm
            </button>
          </form>
        ) : (
          <p className="mt-1 text-[15px] text-mute">Email isn&apos;t set up on this server.</p>
        )}
      </div>

      <div>
        <p className="text-[15px] font-medium text-soft">Discord</p>
        {data.hasDiscord ? (
          <div className="mt-1 flex items-center justify-between gap-3 text-[15px]">
            <span className="text-ink">Webhook saved</span>
            <button onClick={() => save.mutate({ discordWebhookUrl: "" })} className={quietButton}>
              Remove
            </button>
          </div>
        ) : (
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate({ discordWebhookUrl: webhook });
            }}
          >
            <input
              type="url"
              aria-label="Discord webhook address"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhook}
              onChange={(e) => setWebhook(e.target.value)}
              required
              className={inputClass}
            />
            <button type="submit" disabled={save.isPending} className={secondaryButton}>
              Save
            </button>
          </form>
        )}
      </div>

      {save.error && <Notice tone="error">{errorMessage(save.error)}</Notice>}
      {save.data?.status === "confirmation-sent" && (
        <Notice tone="info">Check your inbox and press the link to confirm this address.</Notice>
      )}
    </section>
  );
}

export function AlertsView() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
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
      {adding && <NewAlertForm onClose={() => setAdding(false)} />}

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
          <Inbox />
          {!session?.user.isDemo && <DeliverySettings />}
        </div>
      </div>
    </div>
  );
}
