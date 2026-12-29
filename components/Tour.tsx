"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Icon } from "@/components/icons";
import { linkClass, primaryButton, secondaryButton } from "@/components/ui";

// Offered once on each device: once in the demo, and once to someone with a wallet of their own.
const key = (isDemo: boolean) => `nexus:tour:${isDemo ? "demo" : "account"}`;
const listeners = new Set<() => void>();
const seenHere = new Set<string>();

function wasOffered(name: string): boolean {
  if (seenHere.has(name)) return true;
  try {
    return localStorage.getItem(name) !== null;
  } catch {
    return false;
  }
}

function remember(name: string) {
  seenHere.add(name);
  try {
    localStorage.setItem(name, "seen");
  } catch {
    // Storage can be off. It is then offered again after a reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

interface Step {
  href: string;
  title: string;
  text: string;
  tip: string;
}

const steps = (isDemo: boolean, hasWallet: boolean): Step[] => [
  {
    href: "/",
    title: "Home: what it's all worth",
    text: "The big number is the value of all your coins together, in dollars. It goes up and down as prices change.",
    tip: "Green means up. Red means down.",
  },
  {
    href: "/portfolio",
    title: "Portfolio: the coins you have",
    text: "This is the full list of your coins, and what each one is worth now.",
    tip: "Press a coin's name to see when it was bought, what it cost, and whether it made or lost money.",
  },
  {
    href: "/market",
    title: "Market: look up any coin",
    text: "Here are the 1,000 largest coins in the world and their prices, whether you own them or not.",
    tip: "Press the star next to a coin to keep an eye on it.",
  },
  {
    href: "/alerts",
    title: "Alerts: let Folioheron watch for you",
    text: "Choose a coin and a price. Folioheron tells you when the coin gets there, so you don't have to keep checking.",
    tip: "You get one message when the price passes your number, not a stream of them.",
  },
  {
    href: "/wallets",
    title: "Wallets: where your coins are kept",
    text: hasWallet
      ? "A wallet is a bit like a bank account for coins. Folioheron reads what is in it, and nothing more."
      : "You don't need a wallet. If you ever get one, add its address here, and your coins show up by themselves.",
    tip: "Folioheron can look, but it can never move or spend your coins.",
  },
  {
    href: "/dashboard",
    title: "Dashboard: the details",
    text: "The same coins with more charts: how the value changed over time, and which coins make up most of it.",
    tip: isDemo
      ? "That's everything. These coins are pretend, so press whatever you like."
      : "That's everything. You can take this tour again from the Help page.",
  },
];

const TourContext = createContext<() => void>(() => undefined);

/** Start the tour from the beginning. Only for someone who is signed in. */
export const useTour = () => useContext(TourContext);

/**
 * A walk through the real pages, with a card that says in plain words what each one is for. The
 * page stays usable meanwhile, so people can try what they read about.
 */
export function Tour({ children }: { children: React.ReactNode }) {
  const tr = useTr();
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [step, setStep] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const isDemo = session?.user.isDemo ?? false;
  const name = key(isDemo);
  const offered = useSyncExternalStore(
    subscribe,
    () => wasOffered(name),
    () => true
  );
  const all = steps(isDemo, Boolean(session?.user.address));

  // Someone who can't see the card is told about each step as well.
  useEffect(() => {
    if (step !== null) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const show = (next: number) => {
    remember(name);
    setStep(next);
    router.push(all[next].href);
  };
  const end = () => {
    remember(name);
    setStep(null);
  };

  const isWelcome = step === null && !offered && pathname !== "/help";
  const isShown = Boolean(session) && (step !== null || isWelcome);
  const current = step === null ? null : all[step];

  return (
    <TourContext.Provider value={() => show(0)}>
      {children}
      {isShown && (
        <>
          {/* So that the end of the page can still be scrolled out from under the card. */}
          <div aria-hidden className="h-80" />
          <section
            aria-labelledby={titleId}
            className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 max-h-[70vh] overflow-y-auto rounded-3xl bg-raised p-5 shadow-2xl ring-2 ring-accent sm:left-auto sm:right-6 sm:w-[27rem] sm:p-6 lg:bottom-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id={titleId}
                ref={heading}
                tabIndex={-1}
                className="text-xl font-semibold outline-none"
              >
                {(current && tr(current.title)) ??
                  (isDemo ? tr("Welcome to the demo") : tr("Welcome to Folioheron"))}
              </h2>
              <button
                onClick={end}
                aria-label={tr("Close the tour")}
                className="-mr-2 -mt-1.5 rounded-xl p-2 hover:bg-panel"
              >
                <Icon name="close" />
              </button>
            </div>
            {current ? (
              <>
                <p className="mt-2 text-lg leading-relaxed">{tr(current.text)}</p>
                <p className="mt-2 text-base text-soft">{tr(current.tip)}</p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {step! < all.length - 1 ? (
                    <button onClick={() => show(step! + 1)} className={primaryButton}>
                      {tr("Next")}
                    </button>
                  ) : (
                    <button onClick={end} className={primaryButton}>
                      {tr("Finish")}
                    </button>
                  )}
                  {step! > 0 && (
                    <button onClick={() => show(step! - 1)} className={secondaryButton}>
                      {tr("Back")}
                    </button>
                  )}
                  <span className="ml-auto text-[0.9375rem] text-soft">
                    {tr("Step {0} of {1}", step! + 1, all.length)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-lg leading-relaxed">
                  {tr(
                    "Folioheron shows what your coins are worth, all in one place.{0}",
                    isDemo &&
                      tr(" The coins here are pretend, so nothing you press can cost you money.")
                  )}
                </p>
                <p className="mt-2 text-base text-soft">
                  {tr("Would you like a short tour? It takes about a minute.")}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <button onClick={() => show(0)} className={primaryButton}>
                    {tr("Show me around")}
                  </button>
                  <button onClick={end} className={secondaryButton}>
                    {tr("No, thanks")}
                  </button>
                  <Link
                    href="/help"
                    onClick={end}
                    className={`${linkClass} ml-auto text-[0.9375rem]`}
                  >
                    {tr("Help")}
                  </Link>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </TourContext.Provider>
  );
}
