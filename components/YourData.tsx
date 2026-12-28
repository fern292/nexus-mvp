"use client";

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
import { formatDay } from "@/lib/format";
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
        This deletes your portfolios, purchases, wallets you follow, alerts and history from Nexus.
        You can&apos;t undo it, unless you downloaded a backup.
      </p>
      <p className="text-soft">
        {session?.user.isDemo
          ? "You can start a new demo whenever you like."
          : "Your wallet and your coins aren't touched. If you sign in again, you start with an empty Nexus."}
      </p>
      {remove.error && <Notice tone="error">{errorMessage(remove.error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => remove.mutate()}
          disabled={remove.isPending || remove.isSuccess}
          className={dangerButton}
        >
          {remove.isPending && <Spinner />}
          Delete everything
        </button>
        <button onClick={close} disabled={remove.isPending} className={secondaryButton}>
          Keep my account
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

const plural = (n: number, one: string) =>
  `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;

/** Choose a backup file, see what is in it, and put it in place of what is here now. */
function Restore({ close }: { close: () => void }) {
  const queryClient = useQueryClient();
  const send = (backup: unknown, replace: boolean) =>
    api<{ data: Restored }>("/api/backup", "POST", { backup, replace }).then(({ data }) => data);
  const read = useMutation({
    mutationFn: async (file: File) => {
      if (file.size > MAX_BYTES) throw new Error("That file is too large to be a Nexus backup");
      let backup: unknown;
      try {
        backup = JSON.parse(await file.text());
      } catch {
        throw new Error("This isn't a backup from Nexus");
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
        <p className="text-soft">Your backup is back in Nexus.</p>
        <button onClick={close} className={primaryButton}>
          Done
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
            This backup is from {formatDay(inside.madeAt.slice(0, 10))}. It has{" "}
            {plural(inside.portfolios.length, "portfolio")} ({inside.portfolios.join(", ")}),{" "}
            {plural(inside.wallets, "wallet")}, {plural(inside.trades, "trade")} and{" "}
            {plural(inside.alerts, "alert")}.
          </p>
          <Notice tone="warning">
            It takes the place of everything you have in Nexus now. If you may want that back,
            download a backup of it first.
          </Notice>
        </>
      ) : (
        <p className="text-soft">
          Choose the file you downloaded earlier. Its name starts with “nexus-backup”. Nothing
          changes until you confirm it.
        </p>
      )}
      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        {inside ? (
          <button
            onClick={() => restore.mutate()}
            disabled={restore.isPending}
            className={primaryButton}
          >
            {restore.isPending && <Spinner />}
            Replace what I have now
          </button>
        ) : (
          <label
            className={`${primaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent`}
          >
            {read.isPending && <Spinner />}
            Choose the file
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
          Cancel
        </button>
      </div>
    </div>
  );
}

export function YourData() {
  const [open, setOpen] = useState<"restore" | "delete" | null>(null);
  const close = () => setOpen(null);
  return (
    <section id="your-data" className={`${cardClass} space-y-4 p-5`}>
      <h2 className="text-lg font-semibold">Your data</h2>
      <p className="text-[0.9375rem] text-mute">
        Nexus doesn&apos;t know your name, email address or phone number. Read{" "}
        <Link href="/privacy" className={linkClass}>
          what it does keep
        </Link>
        .
      </p>
      <div className="space-y-3 border-t border-line pt-4">
        <div>
          <h3 className="font-medium">Backup</h3>
          <p className="text-[0.9375rem] text-mute">
            A file with your portfolios, purchases, wallets to follow and alerts. Nexus keeps no
            copy of it, so put it somewhere safe.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/backup" download className={secondaryButton}>
            Download a backup
          </a>
          <button onClick={() => setOpen("restore")} className={secondaryButton}>
            Restore a backup
          </button>
        </div>
      </div>
      <div className="border-t border-line pt-4">
        <button onClick={() => setOpen("delete")} className={secondaryButton}>
          Delete my account and all data
        </button>
      </div>
      {open === "restore" && (
        <Dialog title="Restore a backup" onClose={close}>
          <Restore close={close} />
        </Dialog>
      )}
      {open === "delete" && (
        <Dialog title="Delete everything?" onClose={close}>
          <DeleteEverything close={close} />
        </Dialog>
      )}
    </section>
  );
}
