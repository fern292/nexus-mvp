"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { CountryChoice } from "@/components/CountryChoice";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { OwnWords } from "@/components/OwnWords";
import { Select } from "@/components/PortfolioPicker";
import {
  cardClass,
  Change,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { type FrenchSales, type LotSales, type PooledSales, useApi } from "@/lib/client-api";
import type { NamedCoin } from "@/lib/coin-names";
import { type LotMethod, type TaxMethod } from "@/lib/tax-report";
import { useTaxMethod } from "@/lib/use-tax-method";
import {
  addUpOutcomes,
  isPoolMethod,
  PARTS,
  type PoolMethod,
  sellPart,
  type Sellable,
} from "@/lib/what-if";
import { FrenchResult } from "./french";
import { LotResult } from "./lots";
import { PooledResult } from "./pooled";
import { CoinRow } from "./row";

type Coin = Sellable<NamedCoin>;

const PAGES: Record<TaxMethod, { subtitle: string; notes: string[] }> = {
  first: {
    subtitle: "What you'd gain or lose, and how US taxes would count it. Nothing is sold.",
    notes: [
      "The coins you bought first count as sold first, wherever they are. Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently. The tax report does that with sales you write down.",
      "Losses count against gains. When you sell at a loss, it lowers what you owe on other sales.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income and your state. This is a record to help you, not tax advice.",
    ],
  },
  uk: {
    subtitle: "What you'd gain or lose, worked out the way HMRC wants it. Nothing is sold.",
    notes: [
      "What you'd sell is matched with what you bought today, and then with all your other coins of that kind at their average cost.",
      "Buying the same coin again within 30 days changes what the sale made, as it is then matched with that purchase first.",
      "The first £3,000 you gain in a tax year is tax-free, after taking off your losses. It is the same for 2026/27 and 2027/28. Above that you pay 18% or 24%, depending on your income.",
      "Purchases count at the Bank of England's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  average: {
    subtitle: "What you'd gain or lose, worked out the way Canada wants it. Nothing is sold.",
    notes: [
      "Each coin you'd sell counts as costing the average of all you have of it, wherever it is and however long you kept it.",
      "Half of what you gain is added to your income. Half of a loss can only be taken off gains, of this year or another.",
      "A loss doesn't count right away when you buy the same coin within 30 days before or after the sale, and still have it 30 days after.",
      "When you trade a lot, the tax office can see it as a business. Then all of it counts, not half.",
      "Purchases count at the Bank of Canada's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income and your province. This is a record to help you, not tax advice.",
    ],
  },
  germany: {
    subtitle: "What you'd gain or lose, and what of it Germany leaves tax-free. Nothing is sold.",
    notes: [
      "Coins you kept for more than a year are tax-free in Germany, and a loss on them doesn't count either. For the others, all of the gain is taxed like your salary.",
      "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. From €1,000 on, all of it is. Until 2023 that was €600. It is one limit for everything you sold privately, not only coins.",
      "The coins you bought first count as sold first, wherever they are. Germany looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.",
      "The finance ministry proposed in September 2026 to tax coins bought from 2027 on however long you keep them. That wasn't law at the end of December 2026, so check it before you sell.",
      "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  australia: {
    subtitle: "What you'd gain or lose, and how much of it Australia counts. Nothing is sold.",
    notes: [
      "Half of the gain on coins you kept for at least 12 months doesn't count, without the day you bought and the day you sold. That is for people who live in Australia for tax.",
      "Losses come off first, before that half is taken. Here they come off gains without a discount first, as that lowers your tax the most.",
      "The coins you bought first count as sold first, wherever they are. You may choose other ones when your records show which coins you sold.",
      "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This page doesn't know those new rules yet.",
      "Purchases count at the Reserve Bank of Australia's rate of their day, or at an average of several central banks before 2023. Today's price counts at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  spain: {
    subtitle: "What you'd gain or lose, worked out the way Spain wants it. Nothing is sold.",
    notes: [
      "The coins you bought first count as sold first, wherever they are. Spain takes all your wallets and exchanges together.",
      "How long you kept a coin doesn't matter. What you gain in a year goes with your savings income, taxed at 19% up to €6,000, 21% up to €50,000, 23% up to €200,000, and more above that.",
      "Losses come off gains of the same year first, then off up to a quarter of your interest, dividends and staking. What is left counts in the next four years.",
      "Swapping a coin for another one counts as a sale too.",
      "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  france: {
    subtitle: "What you'd gain or lose, worked out the way France wants it. Nothing is sold.",
    notes: [
      "France looks at all your coins as one. A sale costs the part of everything you paid that it is of everything your coins were worth just before.",
      "So every coin you own has to be written down, wherever it is. A missing one makes the result wrong.",
      "This is for selling for money. Swapping one coin for another isn't taxed, also when the other is a dollar coin such as USDC.",
      "When all your sales of a year bring in €305 or less together, none of it is taxed. Above that, the whole gain is taxed at 31.4% since 2026, or like your other income if you choose that.",
      "A loss only comes off gains of the same year. What is left is lost.",
      "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  portugal: {
    subtitle: "What you'd gain or lose, and what of it Portugal leaves tax-free. Nothing is sold.",
    notes: [
      "Coins you kept for 365 days or more are tax-free in Portugal, and a loss on them doesn't count either. For the others, the gain of the year is taxed at 28%, or like your other income if you choose that.",
      "The coins you bought first count as sold first, wherever they are. Portugal looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.",
      "This is for selling for money. Swapping one coin for another isn't taxed, but the new coin's 365 days begin again.",
      "The 365 days don't help when the exchange or the buyer is in a country without a tax agreement with Portugal.",
      "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
  brazil: {
    subtitle: "What you'd gain or lose, worked out the way Brazil wants it. Nothing is sold.",
    notes: [
      "Each coin you'd sell counts as costing the average of all you have of it, wherever it is and however long you kept it.",
      "In a month in which all your sales together bring in R$35,000 or less, no gain is taxed. Above that, all gains of that month are, at 15% up to R$5 million and more above it.",
      "So spreading sales over several months can leave more of them tax-free.",
      "All of this is for coins at an exchange in Brazil or in your own wallet. For coins at an exchange abroad there is no R$35,000: their gains are taxed at 15% once a year, after losses abroad.",
      "Swapping a coin for another one counts as a sale too.",
      "Purchases count at the Central Bank of Brazil's rate of their day, and today's price at its latest rate.",
      "Prices move, and an exchange keeps a fee, so you'd get a little less than this.",
      "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.",
    ],
  },
};

function Result({ coins, part }: { coins: Coin[]; part: number }) {
  const tr = useTr();
  const today = new Date().toISOString().slice(0, 10);
  const outcomes = coins.map((item) => sellPart(item, part / 100, today));
  const { receivedUsd, shortUsd, longUsd, unknownUsd } = addUpOutcomes(outcomes);
  const cards = [
    [tr("Short-term"), tr("Kept for a year or less. Usually taxed like your salary."), shortUsd],
    [tr("Long-term"), tr("Kept for more than a year. Usually taxed less."), longUsd],
  ] as const;
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className={`${cardClass} p-5`}>
          <dt className="font-medium text-soft">{tr("You'd get about")}</dt>
          <dd>
            <span className="block text-2xl font-medium tabular-nums">
              {tr.dollars(receivedUsd)}
            </span>
            <span className="mt-1 block text-sm text-mute">{tr("At today's prices")}</span>
          </dd>
        </div>
        {cards.map(([label, note, usd]) => (
          <div key={label} className={`${cardClass} p-5`}>
            <dt className="font-medium text-soft">{label}</dt>
            <dd>
              <span className="block text-2xl font-medium tabular-nums">
                {usd === null ? (
                  <span className="text-mute">{tr("None")}</span>
                ) : (
                  <Change percent={usd} text={tr.dollarGain(usd)} />
                )}
              </span>
              <span className="mt-1 block text-sm text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      {unknownUsd > 0 && (
        <Notice tone="info">
          {tr(
            "{0} of this is for coins without a purchase written down, so nobody knows what you'd gain on them. Open the coin and add when you bought it.",
            tr.dollars(unknownUsd)
          )}
        </Notice>
      )}
      <Panel title={tr("By coin")}>
        <ul>
          {coins.map((item, i) => (
            <CoinRow key={item.coin.contract} coin={item.coin} outcome={outcomes[i]} />
          ))}
        </ul>
      </Panel>
    </>
  );
}

/** Which coins to sell and how much of them, with what that would do. */
function Choice({
  coins,
  first,
  children,
}: {
  coins: NamedCoin[];
  first: string;
  /** Gets the coin that was chosen, or null for all of them. */
  children: (contract: string | null, part: number) => ReactNode;
}) {
  const tr = useTr();
  const [chosen, setChosen] = useState(first);
  const [part, setPart] = useState(100);
  const only = coins.some((coin) => coin.contract === chosen) ? chosen : null;
  if (coins.length === 0) {
    return (
      <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
        {tr("You have no coins with a price yet, so there is nothing to work out.")}
      </p>
    );
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Select
          aria-label={tr("Coin")}
          value={only ?? ""}
          onChange={(e) => setChosen(e.target.value)}
          className="w-full sm:w-64"
        >
          <option value="">{tr("All my coins")}</option>
          {coins.map((coin) => (
            <option key={coin.contract} value={coin.contract}>
              {coin.name}
            </option>
          ))}
        </Select>
        <div role="group" aria-label={tr("How much to sell")} className="flex flex-wrap gap-2">
          {PARTS.map((p) => (
            <button
              key={p}
              onClick={() => setPart(p)}
              aria-pressed={p === part}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {p}%
            </button>
          ))}
        </div>
      </div>
      {only && <OwnWords key={only} contract={only} />}
      {children(only, part)}
    </>
  );
}

function Loading({ error }: { error: Error | null }) {
  const tr = useTr();
  if (error) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  return <Skeleton className="h-96" />;
}

function UsSale({ first }: { first: string }) {
  const { data, error } = useApi<{ data: Coin[] }>("/api/what-if");
  if (!data) return <Loading error={error} />;
  const all = data.data;
  return (
    <Choice coins={all.map((item) => item.coin)} first={first}>
      {(only, part) => (
        <Result coins={all.filter((c) => !only || c.coin.contract === only)} part={part} />
      )}
    </Choice>
  );
}

function PooledSale({ first, method }: { first: string; method: PoolMethod }) {
  const { data, error } = useApi<{ data: PooledSales }>(`/api/what-if?method=${method}`);
  if (!data) return <Loading error={error} />;
  const sales = data.data;
  return (
    <Choice coins={sales.coins.map((item) => item.coin)} first={first}>
      {(only, part) => <PooledResult sales={sales} only={only} part={part} method={method} />}
    </Choice>
  );
}

function LotSale({ first, method }: { first: string; method: LotMethod }) {
  const { data, error } = useApi<{ data: LotSales }>(`/api/what-if?method=${method}`);
  if (!data) return <Loading error={error} />;
  const sales = data.data;
  return (
    <Choice coins={sales.coins.map((item) => item.coin)} first={first}>
      {(only, part) => <LotResult sales={sales} only={only} part={part} method={method} />}
    </Choice>
  );
}

function FrenchSale({ first }: { first: string }) {
  const { data, error } = useApi<{ data: FrenchSales }>("/api/what-if?method=france");
  if (!data) return <Loading error={error} />;
  const sales = data.data;
  return (
    <Choice coins={sales.coins.map((item) => item.coin)} first={first}>
      {(only, part) => <FrenchResult sales={sales} only={only} part={part} />}
    </Choice>
  );
}

/** What selling would bring in, and how someone's country would count it. Nothing is sold. */
export function SellView({ first }: { first: string }) {
  const tr = useTr();
  const [method, setMethod] = useTaxMethod();
  const { subtitle, notes } = PAGES[method];
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader title={tr("What if I sold today?")} subtitle={tr(subtitle)} />
      <CountryChoice method={method} onChoose={setMethod} />
      {method === "first" ? (
        <UsSale first={first} />
      ) : method === "france" ? (
        <FrenchSale first={first} />
      ) : isPoolMethod(method) ? (
        <PooledSale key={method} first={first} method={method} />
      ) : (
        <LotSale key={method} first={first} method={method} />
      )}
      <Panel title={tr("Before you use this")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {notes.map((note) => (
            <li key={note}>{tr(note)}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
