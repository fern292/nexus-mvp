"use client";

import { useSyncExternalStore } from "react";
import { useTr } from "@/components/Language";
import { Icon } from "@/components/icons";
import { cardClass, primaryButton } from "@/components/ui";
import { currentInstallWay, install, type InstallWay, subscribeToInstall } from "@/lib/install";
import { walletConnectProjectId } from "@/lib/wallet";

const STEPS: Partial<Record<InstallWay, string[]>> = {
  iphone: [
    "Press the Share button: a square with an arrow pointing up.",
    "Scroll down and press “Add to Home Screen”.",
    "Press “Add”. Folioheron is now between your other apps.",
  ],
  android: [
    "Open the browser's menu: the three dots in a corner.",
    "Press “Add to Home screen” or “Install app”.",
    "Press “Install” or “Add”. Folioheron is now between your other apps.",
  ],
  "wallet-app": [
    "You're inside a wallet's app, which can't do this.",
    "Open Folioheron in Safari or Chrome, and look for this again.",
  ],
  "mac-safari": ["Open the File menu at the top of the screen.", "Choose “Add to Dock”."],
  computer: [
    "In Chrome or Edge, look at the right end of the address bar.",
    "Press the small icon to install Folioheron. Other browsers may not have it.",
  ],
};

/** Puts Folioheron on the home screen of a phone, or among the programs of a computer. */
export function InstallApp() {
  const tr = useTr();
  // Only the browser knows, so the server says nothing yet.
  const way = useSyncExternalStore(subscribeToInstall, currentInstallWay, () => null);
  if (way === null || way === "installed") return null;
  const steps = STEPS[way];
  const isPhone = /Android|iPhone|iPad/.test(navigator.userAgent) || way === "iphone";
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-semibold">
        {isPhone ? tr("Folioheron on your home screen") : tr("Folioheron as an app")}
      </h2>
      <p className="text-[0.9375rem] text-mute">
        {tr("It opens like any other app. It's free, and there's no app store involved.")}
      </p>
      {way === "done" && (
        <p role="status" className="mt-4 font-medium text-gain">
          {tr("Folioheron is installed. Look for its icon between your other apps.")}
        </p>
      )}
      {way === "button" && (
        <button onClick={() => void install()} className={`${primaryButton} mt-4`}>
          <Icon name="arrive" />
          {tr("Install Folioheron")}
        </button>
      )}
      {steps && (
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-base text-soft">
          {steps.map((step) => (
            <li key={step}>{tr(step)}</li>
          ))}
        </ol>
      )}
      {isPhone && !walletConnectProjectId && (
        <p className="mt-4 text-[0.9375rem] text-mute">
          {tr(
            "For now, this opens the demo only. For your own coins, open Folioheron inside your wallet's app."
          )}
        </p>
      )}
    </section>
  );
}
