"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog } from "@/components/Dialog";
import { useTr } from "@/components/Language";
import { EmailSignIn } from "@/components/SignIn";
import { JoinAccounts } from "@/components/JoinAccounts";
import { tourKey } from "@/components/Tour";
import { Notice, primaryButton, secondaryButton } from "@/components/ui";
import { useAuth } from "@/lib/wallet";

/** Turn the demo into an account of one's own, with an email address. */
function KeepDemo({ onClose }: { onClose: () => void }) {
  const tr = useTr();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { offer } = useAuth();
  const [isKept, setIsKept] = useState(false);

  if (offer) {
    return (
      <Dialog title={tr("You have two accounts")} onClose={onClose}>
        <JoinAccounts offer={offer} onClose={onClose} />
      </Dialog>
    );
  }
  return (
    <Dialog title={tr("Keep your portfolio")} onClose={onClose}>
      {isKept ? (
        <div className="space-y-4">
          <Notice tone="info">
            {tr(
              "Done. This is your own account now, with everything you added. The pretend coins are gone."
            )}
          </Notice>
          <button onClick={onClose} className={`${primaryButton} w-full`}>
            {tr("Show my portfolio")}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-soft">
            {tr(
              "Add your email address and this demo becomes your own account, free. What you added stays. The pretend coins go, so you see only what is yours."
            )}
          </p>
          <EmailSignIn
            adds
            hint={tr("From then on, you sign in with your email address. No password to remember.")}
            onDone={() => {
              // Who was shown around in the demo doesn't need that again.
              try {
                const seen = localStorage.getItem(tourKey(true));
                if (seen) localStorage.setItem(tourKey(false), seen);
              } catch {
                // Then it is offered once more.
              }
              setIsKept(true);
              // What is open may have been about a pretend coin.
              router.push("/");
              void queryClient.invalidateQueries();
            }}
          />
        </div>
      )}
    </Dialog>
  );
}

/** Here and not at the buttons, as those are gone once the demo is an account. */
export function DemoDialogs() {
  const tr = useTr();
  const { demoDialog, openDemoDialog, hasEmail, clearError, signOut } = useAuth();
  const close = () => {
    openDemoDialog(null);
    clearError();
  };
  if (demoDialog === "keep") return <KeepDemo onClose={close} />;
  if (demoDialog !== "leave") return null;
  return (
    <Dialog title={tr("Leave the demo?")} onClose={close}>
      <div className="space-y-5">
        <p className="text-soft">
          {tr(
            "If you leave now, you can't come back to this demo, and what you added in it is lost."
          )}
          {hasEmail && ` ${tr("Add your email address to keep it. That's free.")}`}
        </p>
        <div className="flex flex-wrap gap-2">
          {hasEmail && (
            <button onClick={() => openDemoDialog("keep")} className={primaryButton}>
              {tr("Keep my portfolio")}
            </button>
          )}
          <button
            onClick={async () => {
              close();
              await signOut();
            }}
            className={secondaryButton}
          >
            {tr("Leave anyway")}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
