"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useState } from "react";
import {
  cardClass,
  inputClass,
  Notice,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { PushSwitch } from "@/components/PushSwitch";
import { api, errorMessage, useApi, type DeliverySettings as Settings } from "@/lib/client-api";

export function DeliverySettings() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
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
      <h2 className="text-lg font-semibold text-ink">Where alerts can go</h2>

      <PushSwitch />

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
          <p className="mt-1 text-[15px] text-mute">
            {session?.user.isDemo
              ? "Not in the demo, so nobody can use it to send mail to someone else."
              : "Email isn't set up on this server."}
          </p>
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
