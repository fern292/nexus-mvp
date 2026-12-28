"use client";

import { useMutation } from "@tanstack/react-query";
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
        You can&apos;t undo it.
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

export function YourData() {
  const [open, setOpen] = useState(false);
  return (
    <section id="your-data" className={`${cardClass} space-y-4 p-5`}>
      <h2 className="text-lg font-semibold">Your data</h2>
      <p className="text-[15px] text-mute">
        Nexus doesn&apos;t know your name, email address or phone number. Read{" "}
        <Link href="/privacy" className={linkClass}>
          what it does keep
        </Link>
        .
      </p>
      <button onClick={() => setOpen(true)} className={secondaryButton}>
        Delete my account and all data
      </button>
      {open && (
        <Dialog title="Delete everything?" onClose={() => setOpen(false)}>
          <DeleteEverything close={() => setOpen(false)} />
        </Dialog>
      )}
    </section>
  );
}
