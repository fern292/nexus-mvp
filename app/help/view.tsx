"use client";

import { useTr } from "@/components/Language";
import type { RichTr } from "@/lib/rich-text";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { InstallApp } from "@/components/InstallApp";
import { PlainList, PlainSection } from "@/components/PlainSection";
import { SignInButton, DemoButton } from "@/components/SignIn";
import { LookChoice } from "@/components/LookChoice";
import { TextSize } from "@/components/TextSize";
import { useTour } from "@/components/Tour";
import { linkClass, PageHeader, primaryButton } from "@/components/ui";
import { isDemoAvailable, useAuth } from "@/lib/wallet";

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
    means: "Letting Folioheron know which wallet is yours, so it can show what's in it.",
  },
  {
    word: "Sign",
    means:
      "Pressing a button in your wallet to prove it's yours. Folioheron uses this in place of a password. It's free and moves no money.",
  },
  {
    word: "Portfolio",
    means: "Your list of coins, with what they're worth together.",
  },
  {
    word: "Sync",
    means: "Folioheron looks in your wallet again and updates your list.",
  },
  {
    word: "Alert",
    means: "A message from Folioheron when a coin reaches a price you chose.",
  },
];

const ownSteps = (tr: RichTr) => [
  {
    title: tr("Get a wallet, if you don't have one"),
    text: tr.rich(
      "MetaMask is free. Get it from <0>metamask.io</0>, and follow the steps it shows you.",
      (s) => (
        <a
          href="https://metamask.io/download"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          {s}
        </a>
      )
    ),
  },
  {
    title: tr("Write down your recovery phrase"),
    text: tr(
      "MetaMask gives you a list of secret words. Write them on paper and keep them somewhere safe. Anyone who has them can take your coins."
    ),
  },
  {
    title: tr("Press “Sign in” in Folioheron"),
    text: tr(
      "Choose your wallet there. It opens and shows a message: “Sign in to Folioheron. This is free and moves no funds.”"
    ),
  },
  {
    title: tr("See your coins"),
    text: tr(
      "Folioheron reads what's in your wallet and shows what it's worth. Coins you keep somewhere else, such as Coinbase, can be typed in by hand."
    ),
  },
];

const NO_WALLET = [
  "Press “Sign in” and type in your email address. You get a code of 6 digits, so there is no password to remember.",
  "Under Portfolio, search for a coin you have and type in how much. It doesn't matter where you keep it.",
  "Write down what you paid and when. Folioheron then shows what you made or lost.",
  "Under Alerts, choose a price to hear about. In Settings you can have it sent to your phone.",
];

const SAFETY = [
  "Never tell anyone your recovery phrase, and never type it into a website. Folioheron will never ask for it.",
  "Folioheron only looks. It can't move, spend or sell your coins.",
  "If your wallet ever asks you to send coins or approve spending when you only wanted to sign in, say no.",
  "Now and then, open Wallets and press “Permissions” to see which apps may take coins out of your wallet. Cancel the ones you don't use.",
  "Be careful with coins you didn't expect. Strangers send them to lure people to fake websites.",
];

const GONE = [
  "Look in your wallet's own list of activity first. A trade, a fee or a payment you forgot looks the same to Folioheron.",
  "If it wasn't you, someone may have your recovery phrase. Make a new wallet, with a new phrase, and send what is left there right away.",
  "If only one kind of coin is gone, an app you once allowed may have taken it. Open Wallets, press “Permissions” and cancel the ones you don't trust.",
  "Coins that were sent can't be called back. Anyone who offers to get them back for a fee is a second thief.",
];

/** For someone who has never done this before, so in plain words and a larger size. */
export function HelpView() {
  const tr = useTr();
  const { status } = useSession();
  const { hasEmail } = useAuth();
  const startTour = useTour();
  const isSignedIn = status === "authenticated";
  return (
    <div className="mx-auto max-w-3xl space-y-5 text-lg leading-relaxed">
      <PageHeader
        title={tr("Help")}
        subtitle={tr("Folioheron in plain words, for your first time")}
      />
      <TextSize />
      <LookChoice />
      <PlainSection id="nexus" icon="home" title={tr("What Folioheron does")}>
        <p>
          {tr(
            "Folioheron shows what your digital coins are worth, all in one place. It can also tell you when a price goes up or down. You don't buy or sell anything here."
          )}
        </p>
        {status !== "loading" && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {isSignedIn ? (
              <button onClick={startTour} className={primaryButton}>
                {tr("Show me around")}
              </button>
            ) : (
              <>
                <DemoButton />
                {isDemoAvailable && (
                  <p className="text-base text-soft">
                    {tr(
                      "The easiest way to start. The coins are pretend, and there's nothing to install."
                    )}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </PlainSection>
      <PlainSection id="words" icon="talk" title={tr("Words you'll see")}>
        <dl className="space-y-4">
          {WORDS.map(({ word, means }) => (
            <div key={word}>
              <dt className="font-semibold">{tr(word)}</dt>
              <dd className="text-soft">{tr(means)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5">
          {tr.rich("Want to know more? Read the <0>short guides</0>.", (s) => (
            <Link href="/guides" className={linkClass}>
              {s}
            </Link>
          ))}
        </p>
      </PlainSection>
      {hasEmail && (
        <PlainSection id="no-wallet" icon="hand" title={tr("Start without a wallet")}>
          <p className="mb-5">
            {tr("You only need an email address. This is all there is to it:")}
          </p>
          <PlainList items={NO_WALLET.map((text) => tr(text))} />
          <p className="mt-5">
            {tr("If you have coins in a wallet, or want one, the next part is for you.")}
          </p>
        </PlainSection>
      )}
      <PlainSection id="start" icon="wallet" title={tr("Use Folioheron with your own coins")}>
        <ol className="space-y-4">
          {ownSteps(tr).map(({ title, text }, i) => (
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
            <SignInButton size="lg" />
          </div>
        )}
      </PlainSection>
      <InstallApp />
      <PlainSection id="gone" icon="leave" title={tr("If coins left without you")}>
        <PlainList items={GONE.map((text) => tr(text))} />
        <p className="mt-5">
          {tr.rich("Under <0>Alerts</0>, “Coins leave” tells you when it happens.", (s) => (
            <Link href="/alerts" className={linkClass}>
              {s}
            </Link>
          ))}
        </p>
      </PlainSection>
      <PlainSection id="safety" icon="lock" title={tr("Stay safe")}>
        <PlainList items={SAFETY.map((text) => tr(text))} />
        <p className="mt-5">
          {tr.rich(
            "Folioheron never asks for your name or phone number. Read <0>what it does keep</0>.",
            (s) => (
              <Link href="/privacy" className={linkClass}>
                {s}
              </Link>
            )
          )}
        </p>
      </PlainSection>
    </div>
  );
}
