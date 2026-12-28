"use client";

import { useSession } from "next-auth/react";
import { Icon, type IconName } from "@/components/icons";
import { ConnectButton, DemoButton } from "@/components/SignIn";
import { useTour } from "@/components/Tour";
import { cardClass, linkClass, PageHeader, primaryButton } from "@/components/ui";
import { isDemoAvailable } from "@/lib/wallet";

const WORDS = [
  {
    word: "Coin or token",
    means:
      "Digital money, such as Bitcoin or Ethereum. Its price changes all day, like the price of a stock.",
  },
  {
    word: "Wallet",
    means:
      "An app that keeps your coins, a bit like a bank account. Only you hold the key to it. MetaMask is a well-known one.",
  },
  {
    word: "Wallet address",
    means:
      "The long code that starts with 0x. It's like an account number: others can use it to send you coins or see what you have, but not to take anything.",
  },
  {
    word: "Connect",
    means: "Letting Nexus know which wallet is yours, so it can show what's in it.",
  },
  {
    word: "Sign",
    means:
      "Pressing a button in your wallet to prove it's yours. Nexus uses this in place of a password. It's free and moves no money.",
  },
  {
    word: "Portfolio",
    means: "Your list of coins, with what they're worth together.",
  },
  {
    word: "Sync",
    means: "Nexus looks in your wallet again and updates your list.",
  },
  {
    word: "Alert",
    means: "A message from Nexus when a coin reaches a price you chose.",
  },
];

const OWN_STEPS = [
  {
    title: "Get a wallet, if you don't have one",
    text: (
      <>
        MetaMask is free. Get it from{" "}
        <a
          href="https://metamask.io/download"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          metamask.io
        </a>
        , and follow the steps it shows you.
      </>
    ),
  },
  {
    title: "Write down your recovery phrase",
    text: "MetaMask gives you a list of secret words. Write them on paper and keep them somewhere safe. Anyone who has them can take your coins.",
  },
  {
    title: "Press “Connect wallet” in Nexus",
    text: "Your wallet opens and asks you to sign in. The message says “Sign in to Nexus. This is free and moves no funds.”",
  },
  {
    title: "See your coins",
    text: "Nexus reads what's in your wallet and shows what it's worth. Coins you keep somewhere else, such as Coinbase, can be typed in by hand.",
  },
];

const SAFETY = [
  "Never tell anyone your recovery phrase, and never type it into a website. Nexus will never ask for it.",
  "Nexus only looks. It can't move, spend or sell your coins.",
  "If your wallet ever asks you to send coins or approve spending when you only wanted to sign in, say no.",
  "Be careful with coins you didn't expect. Strangers send them to lure people to fake websites.",
];

function Section({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${cardClass} p-5 sm:p-8`}>
      <h2 id={`${id}-title`} className="mb-4 flex items-center gap-3 text-2xl font-medium">
        <Icon name={icon} className="h-7 w-7 text-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}

/** For someone who has never done this before, so in plain words and a larger size. */
export function HelpView() {
  const { status } = useSession();
  const startTour = useTour();
  const isSignedIn = status === "authenticated";
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader title="Help" subtitle="Nexus in plain words, for your first time" />

      <Section id="nexus" icon="home" title="What Nexus does">
        <p>
          Nexus shows what your digital coins are worth, all in one place. It can also tell you when
          a price goes up or down. You don&apos;t buy or sell anything here.
        </p>
        {status !== "loading" && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {isSignedIn ? (
              <button onClick={startTour} className={primaryButton}>
                Show me around
              </button>
            ) : (
              <>
                <DemoButton />
                {isDemoAvailable && (
                  <p className="text-base text-soft">
                    The easiest way to start. The coins are pretend, and there&apos;s nothing to
                    install.
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </Section>

      <Section id="words" icon="talk" title="Words you'll see">
        <dl className="space-y-4">
          {WORDS.map(({ word, means }) => (
            <div key={word}>
              <dt className="font-semibold">{word}</dt>
              <dd className="text-soft">{means}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="start" icon="wallet" title="Use Nexus with your own coins">
        <ol className="space-y-4">
          {OWN_STEPS.map(({ title, text }, i) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-raised text-base font-semibold"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-soft">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        {status === "unauthenticated" && (
          <div className="mt-6">
            <ConnectButton size="lg" />
          </div>
        )}
      </Section>

      <Section id="safety" icon="lock" title="Stay safe">
        <ul className="list-disc space-y-3 pl-6 text-soft marker:text-accent">
          {SAFETY.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
