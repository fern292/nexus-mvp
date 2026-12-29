"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, quietButton } from "@/components/ui";
import { useApi, type MarketPick, type Portfolio, type Summary } from "@/lib/client-api";
import { PICKS } from "@/lib/use-market";

// Whether someone put it away, on this device.
const KEY = "nexus:start-guide";
const listeners = new Set<() => void>();
let isHiddenHere = false;

function isHidden(): boolean {
  try {
    return isHiddenHere || localStorage.getItem(KEY) !== null;
  } catch {
    return isHiddenHere;
  }
}

function hide() {
  isHiddenHere = true;
  try {
    localStorage.setItem(KEY, "hidden");
  } catch {
    // Storage can be off. It is then back after a reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function Steps() {
  const tr = useTr();
  const { data: portfolios } = useApi<{ data: Portfolio[] }>("/api/portfolios");
  const { data: summary } = useApi<Summary>("/api/dashboard/summary");
  const { data: picks } = useApi<{ data: MarketPick[] }>(PICKS);
  const { data: follows } = useApi<{ data: Record<string, number> }>("/api/famous/follows");
  if (!portfolios || !summary || !picks || !follows) return null;

  const steps = [
    {
      title: "Add your first coin",
      text: "Search for a coin you have and type in how much. Folioheron does the rest.",
      href: "/portfolio",
      isDone: portfolios.data.some((p) => p.tokenCount > 0),
    },
    {
      title: "Write down what you paid",
      text: "Press a coin in your portfolio and add when you bought it. You then see what you made or lost.",
      href: "/portfolio",
      isDone: summary.gain !== null,
    },
    {
      title: "Set your first alert",
      text: "Choose a coin and a price, and Folioheron tells you when it gets there.",
      href: "/alerts",
      isDone: summary.activeAlerts > 0,
    },
    {
      title: "Follow something",
      text: "Star a coin in Market Watch, or hear about it when a famous wallet moves a lot.",
      href: "/market",
      isDone: picks.data.some((p) => p.isWatched) || Object.keys(follows.data).length > 0,
    },
  ];
  const done = steps.filter((s) => s.isDone).length;
  if (done === steps.length) return null;
  const next = steps.find((s) => !s.isDone);

  return (
    <section aria-labelledby="start-guide" className={`${cardClass} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="start-guide" className="text-xl font-semibold">
            {tr("Getting started")}
          </h2>
          <p className="text-mute">
            {tr("You don't need a wallet for any of this. {0} of {1} done.", done, steps.length)}
          </p>
        </div>
        <button onClick={hide} className={quietButton}>
          {tr("Hide this")}
        </button>
      </div>
      <ol className="mt-4 grid gap-3 md:grid-cols-2">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Link
              href={step.href}
              className={`flex h-full gap-4 rounded-2xl bg-raised p-4 hover:ring-1 hover:ring-edge ${
                step === next ? "ring-1 ring-accent" : ""
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-semibold ${
                  step.isDone ? "bg-accent text-on-accent" : "bg-panel"
                }`}
              >
                {step.isDone ? <Icon name="check" className="h-5 w-5" /> : i + 1}
              </span>
              <span>
                <span className="block font-semibold">
                  {tr(step.title)}
                  {step.isDone && <span className="sr-only"> ({tr("Done")})</span>}
                </span>
                <span className="block text-[0.9375rem] text-soft">{tr(step.text)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The first things to do for someone who came with an email address, and so without a wallet. */
export function StartGuide() {
  const { data: session } = useSession();
  const hidden = useSyncExternalStore(subscribe, isHidden, () => true);
  if (!session || session.user.isDemo || session.user.address || hidden) return null;
  return <Steps />;
}
