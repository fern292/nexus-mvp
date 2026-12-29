"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useTr } from "@/components/Language";
import { SignInModal } from "@/components/SignIn";
import {
  cardClass,
  linkClass,
  Notice,
  quietButton,
  secondaryButton,
  Switch,
} from "@/components/ui";
import { api, useApi, type Settings } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { useAuth } from "@/lib/wallet";

type Kind = "email" | "wallet";

/** Whether the newsletter comes to their email address. */
function NewsSwitch() {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data } = useApi<Settings>("/api/settings");
  const save = useMutation({
    mutationFn: (wantsNews: boolean) => api("/api/settings", "PUT", { wantsNews }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/settings"] }),
  });
  if (!data) return null;
  return (
    <div className="space-y-3 border-t border-line pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-medium">{tr("News from Folioheron")}</h3>
          <p className="text-[0.9375rem] text-mute">
            {tr("An email now and then about what's new. Every one has a link to stop them.")}
          </p>
        </div>
        <Switch
          label={tr("News from Folioheron")}
          checked={data.wantsNews}
          disabled={save.isPending}
          onChange={() => save.mutate(!data.wantsNews)}
        />
      </div>
      {save.error && <Notice tone="error">{tr.any(save.error.message)}</Notice>}
    </div>
  );
}

/** The email address and the wallet someone can sign in with. Either is enough. */
export function WaysIn() {
  const tr = useTr();
  const { data: session, update } = useSession();
  const { hasEmail } = useAuth();
  const [adds, setAdds] = useState<Kind | null>(null);
  const [asks, setAsks] = useState<Kind | null>(null);
  const remove = useMutation({
    mutationFn: async (kind: Kind) => {
      await api("/api/account/ways", "DELETE", { kind });
      await update({});
    },
    onSuccess: () => setAsks(null),
  });
  if (!session || session.user.isDemo) return null;
  const { address, email } = session.user;
  const ways = [
    {
      kind: "email" as const,
      title: tr("Email address"),
      value: email,
      none: tr("Get a code by email instead of using a wallet."),
      add: tr("Add an email address"),
    },
    {
      kind: "wallet" as const,
      title: tr("Wallet"),
      value: address && formatAddress(address),
      none: tr("Not needed. It's another way to sign in, and Folioheron can read what's in it."),
      add: tr("Connect a wallet"),
    },
  ].filter(({ kind, value }) => kind === "wallet" || value || hasEmail);

  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      <h2 className="text-lg font-semibold">{tr("How you sign in")}</h2>
      {ways.map(({ kind, title, value, none, add }) => (
        <div key={kind} className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 basis-52">
            <h3 className="font-medium">{title}</h3>
            <p className={`text-[0.9375rem] ${value ? "break-all text-soft" : "text-mute"}`}>
              {value ?? none}
            </p>
          </div>
          {!value ? (
            <button onClick={() => setAdds(kind)} className={secondaryButton}>
              {add}
            </button>
          ) : asks === kind ? (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => remove.mutate(kind)}
                disabled={remove.isPending}
                className={secondaryButton}
              >
                {tr("Yes, remove it")}
              </button>
              <button onClick={() => setAsks(null)} className={quietButton}>
                {tr("Keep it")}
              </button>
            </div>
          ) : (
            address &&
            email && (
              <button
                onClick={() => setAsks(kind)}
                aria-label={`${tr("Remove")}: ${title}`}
                className={quietButton}
              >
                {tr("Remove")}
              </button>
            )
          )}
        </div>
      ))}
      {remove.error && <Notice tone="error">{tr.any(remove.error.message)}</Notice>}
      {address && (
        <p className="text-[0.9375rem] text-mute">
          {tr.rich("To see the coins in your wallet, add it under <0>Wallets</0>.", (s) => (
            <Link href="/wallets" className={linkClass}>
              {s}
            </Link>
          ))}
        </p>
      )}
      {email && <NewsSwitch />}
      {adds && <SignInModal adds={adds} onClose={() => setAdds(null)} />}
    </section>
  );
}
