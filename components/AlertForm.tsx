"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { TokenDetails, TokenPicker } from "@/components/TokenSearch";
import {
  inputClass,
  linkClass,
  Notice,
  primaryButton,
  quietButton,
  secondaryButton,
} from "@/components/ui";
import { CHANNELS, TYPES, type Alert, type AlertType, type Channel } from "@/lib/alert-text";
import {
  api,
  errorMessage,
  useApi,
  type DeliverySettings,
  type FoundToken,
} from "@/lib/client-api";
import { formatUsd } from "@/lib/format";

/** A token in a portfolio. Offered first, though an alert can watch any other too. */
interface HeldToken {
  contract: string;
  name: string | null;
  symbol: string | null;
  priceUsd: number | null;
}

/** Make an alert. For one token when it is given, and otherwise for any the visitor picks. */
export function AlertForm({
  coin,
  onClose,
  onCreated,
}: {
  coin?: FoundToken;
  onClose: () => void;
  onCreated?: (alert: Alert) => void;
}) {
  const queryClient = useQueryClient();
  const { data: held } = useApi<{ data: HeldToken[] }>("/api/alerts/tokens");
  const { data: settings } = useApi<DeliverySettings>("/api/settings");
  const [type, setType] = useState<AlertType>("PRICE_ABOVE");
  const [token, setToken] = useState<FoundToken | null>(coin ?? null);
  const [threshold, setThreshold] = useState("");
  const [channel, setChannel] = useState<Channel>("INAPP");

  const create = useMutation({
    mutationFn: () =>
      api<{ data: Alert }>("/api/alerts", "POST", {
        type,
        contract: token?.contract,
        threshold,
        channel,
      }),
    onSuccess: async ({ data }) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      onCreated?.(data);
      onClose();
    },
  });

  const available: Record<Channel, boolean> = {
    INAPP: true,
    EMAIL: Boolean(settings?.email),
    DISCORD: Boolean(settings?.hasDiscord),
  };
  const isAboutPrice = type !== "NEW_ASSET";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate();
      }}
      className="space-y-5"
    >
      <fieldset>
        <legend className="mb-2 text-[15px] font-medium text-soft">Tell me when</legend>
        <div className={`grid gap-2 ${coin ? "" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {TYPES.filter((t) => !coin || t.value !== "NEW_ASSET").map((t) => (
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

      {isAboutPrice && (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-[15px] font-medium text-soft">Token</p>
            {token ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <TokenDetails token={token} />
                  {!coin && (
                    <button type="button" onClick={() => setToken(null)} className={quietButton}>
                      Change
                    </button>
                  )}
                </div>
                {token.priceUsd === null && (
                  <Notice tone="warning">
                    Nexus has no price for this token now. The alert can only fire once there is
                    one.
                  </Notice>
                )}
              </div>
            ) : (
              <TokenPicker
                label="Find a token to watch"
                held={(held?.data ?? []).map((t) => ({
                  ...t,
                  name: t.name ?? "",
                  symbol: t.symbol ?? "",
                  listed: true,
                }))}
                onPick={setToken}
              />
            )}
          </div>
          <div className="sm:max-w-sm">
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
            {token?.priceUsd != null && type !== "VALUE_DROP" && (
              <p className="mt-1 text-sm text-mute">Now at {formatUsd(token.priceUsd)}</p>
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
            Set up email or Discord in{" "}
            <Link href="/settings" className={linkClass}>
              Settings
            </Link>{" "}
            to use them here. Every alert also shows in the app.
          </p>
        )}
      </fieldset>

      {create.error && <Notice tone="error">{errorMessage(create.error)}</Notice>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={create.isPending || (isAboutPrice && !token)}
          className={primaryButton}
        >
          {create.isPending ? "Creating..." : "Create alert"}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
}
