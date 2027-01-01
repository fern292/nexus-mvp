"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { ValueChart, MoverBars } from "@/components/charts";
import { Icon, TokenMark, type IconName } from "@/components/icons";
import { SyncBadge } from "@/components/PortfolioPicker";
import { SignInButton, DemoButton } from "@/components/SignIn";
import { cardClass, Change, linkClass, Total } from "@/components/ui";
import { formatUsd } from "@/lib/format";
import { TOOLS } from "@/lib/tools";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { LOST_DEVICE } from "@/lib/lost-device";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { SCAMMED } from "@/lib/scammed";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { TRANSACTION } from "@/lib/transaction";

// Everything pictured here is made up, and the page says so.
const TOKENS = [
  { contract: "native", name: "Ethereum", amount: "3.5 ETH", usd: 5530, change: 2.4 },
  { contract: "coingecko:bitcoin", name: "Bitcoin", amount: "0.06 BTC", usd: 2958, change: 0.8 },
  {
    contract: "0x514910771af9ca656af840dff83e8264ecf986ca",
    name: "Chainlink",
    amount: "120 LINK",
    usd: 939.6,
    change: -3.1,
  },
  {
    contract: "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c",
    name: "Enjin Coin",
    amount: "24,000 ENJ",
    usd: 369.6,
    change: 6.8,
  },
];
const TOTAL = TOKENS.reduce((sum, token) => sum + token.usd, 0);
const MOVERS = [
  { contract: "native", symbol: "ETH", name: "Ethereum", change24h: 2.4, gainUsd: 129.61 },
  { contract: "link", symbol: "LINK", name: "Chainlink", change24h: -3.1, gainUsd: -30.06 },
  { contract: "enj", symbol: "ENJ", name: "Enjin Coin", change24h: 6.8, gainUsd: 23.53 },
  { contract: "btc", symbol: "BTC", name: "Bitcoin", change24h: 0.8, gainUsd: 23.48 },
];
const POINTS = Array.from({ length: 31 }, (_, i) => ({
  // At an hour that is on the same day almost everywhere, so that server and browser agree on it.
  at: new Date(Date.UTC(2026, 0, i + 1, 10)).toISOString(),
  totalUsd: TOTAL * (1 - (0.005 * (30 - i) - 0.03 * Math.sin(i / 2.6)) * Math.min(1, (30 - i) / 4)),
}));

/** The dashboard in small, made of the same parts as the real one. */
function Preview() {
  const tr = useTr();
  return (
    <figure className="mx-auto mt-14 max-w-5xl lg:mt-16">
      <div className="relative overflow-hidden rounded-3xl bg-rail p-3 ring-1 ring-line sm:p-5">
        <div className="grid gap-3 text-left sm:gap-4 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className={`${cardClass} overflow-hidden`}>
            <div className="p-5 pb-0 sm:px-6">
              <p className="text-[0.9375rem] font-medium text-mute">{tr("Total value")}</p>
              <Total value={TOTAL} className="text-[clamp(2.6rem,7vw,3.6rem)]" />
              <p className="text-lg font-medium">
                <Change percent={1.52} text="+$146.56" />
              </p>
            </div>
            <div aria-hidden className="mt-2">
              <ValueChart points={POINTS} range="1M" compact />
            </div>
          </div>
          <div className={`${cardClass} hidden p-5 md:block`}>
            <p className="mb-3 font-semibold">{tr("What moved it today")}</p>
            <MoverBars movers={MOVERS} />
          </div>
          <ul className={`${cardClass} divide-y divide-line px-5 py-2 md:col-span-2`}>
            {TOKENS.map((token) => (
              <li key={token.contract} className="flex items-center gap-3 py-3">
                <TokenMark contract={token.contract} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{token.name}</span>
                  <span className="block text-sm text-mute">{token.amount}</span>
                </span>
                <span className="text-right font-mono text-sm">
                  <span className="block text-[0.9375rem] font-medium">{formatUsd(token.usd)}</span>
                  <Change percent={token.change} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-mute">
        {tr("A sample portfolio, with made-up amounts and prices")}
      </figcaption>
    </figure>
  );
}

function Feature({
  icon,
  title,
  text,
  className = "",
  children,
}: {
  icon: IconName;
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <li className={`${cardClass} flex flex-col p-6 sm:p-8 ${className}`}>
      <Icon name={icon} className="h-7 w-7 text-accent" />
      <h2 className="mt-4 text-2xl font-medium tracking-tight">{title}</h2>
      <p className="mt-2 max-w-md text-soft">{text}</p>
      <div className="mt-auto pt-7">{children}</div>
    </li>
  );
}

function SmallPortfolio({ name, usd, isSynced }: { name: string; usd: number; isSynced: boolean }) {
  return (
    <div className="rounded-2xl bg-raised p-5">
      <p className="font-semibold">{name}</p>
      <p className="mb-1 text-2xl font-medium tabular-nums">{formatUsd(usd)}</p>
      <SyncBadge isSynced={isSynced} />
    </div>
  );
}

const READS = ["Balances of the wallets you name", "Prices, looked up without your address"];
const NEVER = ["Moves or approves funds", "Asks for a recovery phrase"];

// With the names that the pages have themselves.
const CHECKS = [
  [CHECK_ADDRESS, "Check an address before you send"],
  [CHECK_WEBSITE, "Is this website real?"],
  [TRANSACTION, "What is this transaction?"],
  [SCAM_CHECK, "Is this a crypto scam?"],
];
const HELP = [
  [STUCK_PAYMENT, "My payment is stuck"],
  [ACCOUNT_LOCKED, "My exchange locked my account"],
  [LOST_DEVICE, "My phone or wallet was lost or stolen"],
  [SCAMMED, "I was scammed, what now?"],
];

export function Landing() {
  const tr = useTr();
  return (
    <div className="mx-auto max-w-6xl pb-12 pt-6 lg:pt-14">
      <div className="text-center">
        <h1 className="mx-auto max-w-4xl text-balance text-[clamp(2.4rem,6.5vw,4.5rem)] font-medium leading-[1.05] tracking-tight">
          {tr("See your whole portfolio from above.")}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-soft">
          {tr(
            "Every coin and wallet in one place, what you made or lost, and alerts that matter. Folioheron keeps watch and never touches your coins."
          )}
        </p>
        <div className="mt-8 flex flex-wrap items-start justify-center gap-3">
          <SignInButton size="lg" label={tr("Start my portfolio")} />
          <DemoButton />
        </div>
        <p className="mt-4 text-[0.9375rem] text-mute">
          {tr("Free. With your email address or your wallet.")}
        </p>
      </div>
      <Preview />
      <ul className="mt-16 grid gap-4 sm:gap-5 lg:mt-24 lg:grid-cols-2">
        <Feature
          icon="stack"
          title={tr("Every token, one total")}
          text={tr(
            "Keep several portfolios. Sync one with your wallets, or type in what you like."
          )}
          className="lg:row-span-2"
        >
          <p className="text-[0.9375rem] font-medium text-mute">{tr("All portfolios")}</p>
          <Total value={TOTAL} className="mb-4 text-5xl" />
          <div className="space-y-3">
            <SmallPortfolio name={tr("My wallets")} usd={5899.6} isSynced />
            <SmallPortfolio name={tr("Long term")} usd={3897.6} isSynced={false} />
          </div>
        </Feature>
        <Feature
          icon="bell"
          title={tr("Alerts that reach you")}
          text={tr(
            "Set a price, or a rise or drop in a day. Hear about it in the app, or on your phone while Folioheron is closed."
          )}
        >
          <p className="flex items-center gap-3 rounded-2xl bg-raised p-4 font-medium">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
            {tr("Enjin Coin is above $0.015")}
          </p>
        </Feature>
        <Feature
          icon="lock"
          title={tr("Read-only by design")}
          text={tr(
            "Signing in is free and gives no access to your coins. Folioheron never asks to move your funds."
          )}
        >
          <div className="grid gap-5 text-[0.9375rem] sm:grid-cols-2">
            {[
              { heading: "Folioheron reads", list: READS },
              { heading: "Folioheron never", list: NEVER },
            ].map(({ heading, list }) => (
              <div key={heading}>
                <h3 className="font-semibold">{tr(heading)}</h3>
                <ul className="mt-1 space-y-1 text-soft">
                  {list.map((line) => (
                    <li key={line}>{tr(line)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Feature>
      </ul>
      <div className="mt-16 grid gap-4 sm:gap-5 md:grid-cols-2 lg:mt-24">
        {[
          { title: tr("Check before you send or sign"), links: CHECKS },
          { title: tr("Something went wrong?"), links: HELP },
        ].map(({ title, links }) => (
          <nav key={title} aria-label={title} className="px-1 sm:px-4">
            <h2 className="text-xl font-medium">{title}</h2>
            <ul className="mt-2 divide-y divide-line">
              {links.map(([href, name]) => (
                <li key={href}>
                  <Link href={href} className={`${linkClass} block py-3`}>
                    {tr(name)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-line pt-6">
        {[
          ["/help", "Help"],
          ["/guides", "Short guides"],
          ["/market", "Market Watch"],
          [TOOLS, "All tools"],
          ["/privacy", "Privacy"],
        ].map(([href, name]) => (
          <Link key={href} href={href} className={linkClass}>
            {tr(name)}
          </Link>
        ))}
      </p>
    </div>
  );
}
