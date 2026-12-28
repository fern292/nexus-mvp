"use client";

import { useTr } from "@/components/Language";
import type { Tr } from "@/lib/language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import {
  cardClass,
  dangerButton,
  linkClass,
  Notice,
  primaryButton,
  secondaryButton,
  Spinner,
} from "@/components/ui";
import { api, errorMessage } from "@/lib/client-api";
import { useAuth } from "@/lib/wallet";

/** Also what this browser remembers, such as which portfolio was open last. */
function forgetChoices() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("nexus"))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage is switched off, so there is nothing in it.
  }
}

function DeleteEverything({ close }: { close: () => void }) {
  const tr = useTr();
  const { data: session } = useSession();
  const { signOut } = useAuth();
  const router = useRouter();
  const remove = useMutation({
    mutationFn: () => api("/api/account", "DELETE", { confirm: true }),
    onSuccess: async () => {
      forgetChoices();
      await signOut();
      router.replace("/");
    },
  });
  return (
    <div className="space-y-5">
      <p className="text-soft">
        {tr(
          "This deletes your portfolios, purchases, wallets you follow, alerts and history from Folioheron. You can't undo it, unless you downloaded a backup."
        )}
      </p>
      <p className="text-soft">
        {session?.user.isDemo
          ? tr("You can start a new demo whenever you like.")
          : tr(
              "Your wallet and your coins aren't touched. If you sign in again, you start with an empty Folioheron."
            )}
      </p>
      {remove.error && <Notice tone="error">{tr.any(errorMessage(remove.error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => remove.mutate()}
          disabled={remove.isPending || remove.isSuccess}
          className={dangerButton}
        >
          {remove.isPending && <Spinner />}
          {tr("Delete everything")}
        </button>
        <button onClick={close} disabled={remove.isPending} className={secondaryButton}>
          {tr("Keep my account")}
        </button>
      </div>
    </div>
  );
}

const MAX_BYTES = 4_000_000;

interface Restored {
  madeAt: string;
  portfolios: string[];
  wallets: number;
  trades: number;
  alerts: number;
}

const plural = (tr: Tr, n: number, one: string) =>
  tr(`{0} ${one}${n === 1 ? "" : "s"}`, n.toLocaleString("en-US"));

/** Choose a backup file, see what is in it, and put it in place of what is here now. */
function Restore({ close }: { close: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const send = (backup: unknown, replace: boolean) =>
    api<{ data: Restored }>("/api/backup", "POST", { backup, replace }).then(({ data }) => data);
  const read = useMutation({
    mutationFn: async (file: File) => {
      if (file.size > MAX_BYTES)
        throw new Error("That file is too large to be a Folioheron backup");
      let backup: unknown;
      try {
        backup = JSON.parse(await file.text());
      } catch {
        throw new Error("This isn't a backup from Folioheron");
      }
      return { backup, inside: await send(backup, false) };
    },
  });
  const restore = useMutation({
    mutationFn: () => send(read.data!.backup, true),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      // Reads the wallets again, which the file only names.
      void api("/api/assets/sync", "POST")
        .catch(() => undefined)
        .then(() => queryClient.invalidateQueries());
    },
  });

  if (restore.isSuccess) {
    return (
      <div role="status" className="space-y-5">
        <p className="text-soft">{tr("Your backup is back in Folioheron.")}</p>
        <button onClick={close} className={primaryButton}>
          {tr("Done")}
        </button>
      </div>
    );
  }
  const inside = read.data?.inside;
  const error = restore.error ?? read.error;
  return (
    <div className="space-y-5">
      {inside ? (
        <>
          <p className="text-soft">
            {tr(
              "This backup is from {0}. It has {1} ({2}), {3}, {4} and {5}.",
              tr.day(inside.madeAt.slice(0, 10)),
              plural(tr, inside.portfolios.length, "portfolio"),
              inside.portfolios.join(", "),
              plural(tr, inside.wallets, "wallet"),
              plural(tr, inside.trades, "trade"),
              plural(tr, inside.alerts, "alert")
            )}
          </p>
          <Notice tone="warning">
            {tr(
              "It takes the place of everything you have in Folioheron now. If you may want that back, download a backup of it first."
            )}
          </Notice>
        </>
      ) : (
        <p className="text-soft">
          {tr(
            "Choose the file you downloaded earlier. Its name starts with “folioheron-backup”. Nothing changes until you confirm it."
          )}
        </p>
      )}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        {inside ? (
          <button
            onClick={() => restore.mutate()}
            disabled={restore.isPending}
            className={primaryButton}
          >
            {restore.isPending && <Spinner />}
            {tr("Replace what I have now")}
          </button>
        ) : (
          <label
            className={`${primaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent`}
          >
            {read.isPending && <Spinner />}
            {tr("Choose the file")}
            <input
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) read.mutate(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <button onClick={close} disabled={restore.isPending} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
    </div>
  );
}

export function YourData() {
  const tr = useTr();
  const [open, setOpen] = useState<"restore" | "delete" | null>(null);
  const close = () => setOpen(null);
  return (
    <section id="your-data" className={`${cardClass} space-y-4 p-5`}>
      <h2 className="text-lg font-semibold">{tr("Your data")}</h2>
      <p className="text-[0.9375rem] text-mute">
        {tr.rich(
          "Folioheron doesn't know your name, email address or phone number. Read <0>what it does keep</0>.",
          (s) => (
            <Link href="/privacy" className={linkClass}>
              {s}
            </Link>
          )
        )}
      </p>
      <div className="space-y-3 border-t border-line pt-4">
        <div>
          <h3 className="font-medium">{tr("Backup")}</h3>
          <p className="text-[0.9375rem] text-mute">
            {tr(
              "A file with your portfolios, purchases, wallets to follow and alerts. Folioheron keeps no copy of it, so put it somewhere safe."
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/backup" download className={secondaryButton}>
            {tr("Download a backup")}
          </a>
          <button onClick={() => setOpen("restore")} className={secondaryButton}>
            {tr("Restore a backup")}
          </button>
        </div>
      </div>
      <div className="border-t border-line pt-4">
        <button onClick={() => setOpen("delete")} className={secondaryButton}>
          {tr("Delete my account and all data")}
        </button>
      </div>
      {open === "restore" && (
        <Dialog title={tr("Restore a backup")} onClose={close}>
          <Restore close={close} />
        </Dialog>
      )}
      {open === "delete" && (
        <Dialog title={tr("Delete everything?")} onClose={close}>
          <DeleteEverything close={close} />
        </Dialog>
      )}
    </section>
  );
}
