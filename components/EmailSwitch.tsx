"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTr } from "@/components/Language";
import { linkClass, Notice, Switch } from "@/components/ui";
import { api, errorMessage, type Settings, useApi } from "@/lib/client-api";
import { useAuth } from "@/lib/wallet";

/** Alerts by email, for whoever has an address in Settings. */
export function EmailSwitch() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { hasEmail } = useAuth();
  const { data } = useApi<Settings>("/api/settings");
  const save = useMutation({
    mutationFn: (alertEmails: boolean) => api("/api/settings", "PUT", { alertEmails }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["/api/settings"] }),
  });
  if (!hasEmail || !session || session.user.isDemo) return null;
  const { email } = session.user;
  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.9375rem] font-medium text-soft">{tr("Alerts by email")}</p>
          <p className="mt-1 text-[0.9375rem] text-mute">
            {!email
              ? tr.rich(
                  "Add your email address in <0>Settings</0> to get your alerts there too.",
                  (s) => (
                    <Link href="/settings" className={linkClass}>
                      {s}
                    </Link>
                  )
                )
              : data?.alertEmails
                ? tr("They go to {0}. How much you have is left out.", email)
                : tr("Get them at {0} too, without how much you have.", email)}
          </p>
        </div>
        {email && (
          <Switch
            label={tr("Alerts by email")}
            checked={data?.alertEmails ?? false}
            onChange={() => save.mutate(!data?.alertEmails)}
            disabled={!data || save.isPending}
          />
        )}
      </div>
      {save.error && (
        <div className="mt-3">
          <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>
        </div>
      )}
    </div>
  );
}
