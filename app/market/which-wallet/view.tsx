"use client";

import { useState } from "react";
import { useTr } from "@/components/Language";
import { MarketPage, OutsideLink, PickOne } from "@/components/MarketPage";
import { cardClass, Panel, secondaryButton } from "@/components/ui";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { SAFETY } from "@/lib/safety-steps";
import {
  type Answers,
  QUESTIONS,
  siteOf,
  suggest,
  type Suggestion,
  type WalletKind,
  WALLETS_CHECKED,
  WHICH_WALLET,
} from "@/lib/which-wallet";

const KINDS: Record<WalletKind, { title: string; text: string }> = {
  exchange: {
    title: "Leaving it at a well-known exchange is fine for you",
    text: "For a small amount, that is simpler than a wallet, and you can get a new password if you forget it. Turn on two-step login. If the amount grows, look at this page again.",
  },
  app: {
    title: "A wallet app on your phone",
    text: "It is free and quick to set up. The key is on your phone, so keep no more in it than you'd carry in a real wallet.",
  },
  device: {
    title: "A hardware wallet",
    text: "This is a small device that keeps the key away from the internet, so a virus on your computer or phone can't take your coins. It usually costs between $50 and $200.",
  },
  both: {
    title: "A hardware wallet, and an app for small amounts",
    text: "Keep most of it on the device, and only what you use now and then in the app. The app then never sees the key to the rest.",
  },
  wordless: {
    title: "A wallet without words to write down",
    text: "Tangem uses two or three cards that you hold to your phone, and each one is a spare for the others. Zengo is an app that brings your wallet back with your email, your face and a file. In return, you depend more on the maker.",
  },
};

function Makers({ heading, names }: { heading: string; names: string[] }) {
  const tr = useTr();
  if (names.length === 0) return null;
  return (
    <div>
      <h3 className="font-medium">{tr(heading)}</h3>
      <ul className="mt-1">
        {names.map((name) => {
          const [site] = siteOf(name).sites;
          return (
            <li key={name} className="flex flex-wrap items-baseline gap-x-3">
              <span>{name}</span>
              <OutsideLink href={`https://${site}`}>{site}</OutsideLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Outcome({ kind, devices, apps }: Suggestion) {
  const tr = useTr();
  const { title, text } = KINDS[kind];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">{tr(title)}</h2>
      <p className="max-w-prose text-soft">{tr(text)}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Makers heading="Hardware wallets" names={devices} />
        <Makers heading="Apps" names={apps} />
      </div>
      {devices.length + apps.length > 0 && (
        <p className="text-sm text-mute">
          {tr(
            "In the order of the alphabet. Nobody pays us for being here. Checked on {0}.",
            tr.day(WALLETS_CHECKED)
          )}
        </p>
      )}
    </div>
  );
}

/** Which kind of wallet fits someone. What they answer never leaves the browser. */
export function WhichWalletView() {
  const tr = useTr();
  const [answers, setAnswers] = useState<Answers>({});
  const found = suggest(answers);
  const open = QUESTIONS.filter((q) => !answers[q.id]).length;
  return (
    <MarketPage
      path={WHICH_WALLET}
      title={tr("Which wallet suits me?")}
      subtitle={tr("Four short questions, and an honest answer")}
      more={[
        { href: MOVE_OFF, label: tr("Move my coins off an exchange") },
        { href: SAFETY, label: tr("Crypto safety checklist") },
        { href: CHECK_WEBSITE, label: tr("Is this website real?") },
      ]}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          {QUESTIONS.map(({ id, text, options }) => (
            <PickOne
              key={id}
              question={text}
              options={options}
              picked={answers[id]}
              onPick={(picked) => setAnswers({ ...answers, [id]: picked })}
            />
          ))}
        </div>
        <div className="space-y-5 lg:sticky lg:top-6">
          <section
            aria-label={tr("The answer")}
            aria-live="polite"
            className={`${cardClass} p-5 sm:p-6`}
          >
            {found ? (
              <Outcome {...found} />
            ) : (
              <p className="text-soft">
                {open === 1
                  ? tr("One more question, and the answer appears here.")
                  : tr("{0} more questions, and the answer appears here.", open)}
              </p>
            )}
          </section>
          {found && (
            <button onClick={() => setAnswers({})} className={secondaryButton}>
              {tr("Start again")}
            </button>
          )}
          <Panel title={tr("Good to know before you get one")}>
            <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-soft">
              <li>
                {tr(
                  "Buy a device from its maker, never used. If it comes with words already written down, it is a trap."
                )}
              </li>
              <li>
                {tr(
                  "Get an app through the link on the maker's website. There are fake ones in the app stores."
                )}
              </li>
              <li>
                {tr(
                  "No wallet can bring your coins back if you lose both the device and the words."
                )}
              </li>
            </ul>
          </Panel>
          <p className="text-sm text-mute">
            {tr("What you answer stays on this device. Nobody else can see it.")}
          </p>
        </div>
      </div>
    </MarketPage>
  );
}
