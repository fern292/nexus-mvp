"use client";

import Link from "next/link";
import { CountryChoice } from "@/components/CountryChoice";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { type LotSales, type PooledSales, type TaxReport, useApi } from "@/lib/client-api";
import type { NamedCoin } from "@/lib/coin-names";
import { AGE_WORDS } from "@/lib/age-words";
import { germanLimit, isCounted, spreadLotLoss, countGermany } from "@/lib/lot-rules";
import { mostLoss, partWithMostLoss, spreadLoss, spreadPooledLoss } from "@/lib/losses";
import {
  addUpLots,
  type LotMethod,
  nameTaxYear,
  type TaxMethod,
  taxYearOf,
} from "@/lib/tax-report";
import { useTaxMethod } from "@/lib/use-tax-method";
import { isPoolMethod, type PoolMethod, sellPart, type Sellable } from "@/lib/what-if";
import { LossSheet } from "./sheet";

type Coin = Sellable<NamedCoin>;

const today = () => new Date().toISOString().slice(0, 10);

const PAGES: Record<TaxMethod, { subtitle: string; notes: string[] }> = {
  first: {
    subtitle:
      "Selling a coin at a loss can lower your US taxes for the year. Here is what you could sell. Nothing is sold.",
    notes: [
      "A sale has to happen by December 31 to count for this year.",
      "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss.",
      "Think before you buy the same coin back. US law still let such a loss count in December 2026. A bill in Congress would stop that when you buy the coin within 30 days before or after the sale, and it would reach back to sales after September 14, 2026. Waiting 31 days avoids the question.",
      "Losses first count against gains of the same year, then against up to $3,000 of other income, or $1,500 if you're married and file separately. What is left counts in later years.",
      "Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently.",
      "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
    ],
  },
  uk: {
    subtitle:
      "Selling a coin at a loss can lower your UK Capital Gains Tax. Here is what you could sell. Nothing is sold.",
    notes: [
      "The UK tax year ends on April 5. A sale has to happen by then to count for this one.",
      "All losses of a tax year come off the gains of that same year first, also off the first £3,000, which would have been tax-free anyway. So a loss helps most in a year with larger gains.",
      "Losses left over from earlier years only come off gains above £3,000, so nothing of those is wasted.",
      "A loss only counts once you tell HMRC about it, within 4 years after the end of the tax year. It never comes off your salary.",
      "Don't buy the same coin back within 30 days. The sale would then be matched with that purchase, and most of the loss would be gone.",
      "Purchases count at the Bank of England's rate of their day, and today's price at its latest rate.",
      "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
    ],
  },
  average: {
    subtitle:
      "Selling a coin at a loss can lower your taxes on gains in Canada. Here is what you could sell. Nothing is sold.",
    notes: [
      "A sale has to happen by December 31 to count for this year.",
      "Half of a loss comes off half of your gains. It never comes off your salary or other income.",
      "What is left can come off gains of the three years before, or of any later year.",
      "Don't buy the same coin within 30 days before or after the sale if you still have it 30 days after. The loss then doesn't count now, and is added to what the coins you kept cost.",
      "Purchases count at the Bank of Canada's rate of their day, and today's price at its latest rate.",
      "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
    ],
  },
  germany: {
    subtitle:
      "Selling a coin at a loss can lower your German taxes on other sales. Here is what you could sell. Nothing is sold.",
    notes: [
      "A sale has to happen by December 31 to count for this year.",
      "Only coins you kept for a year or less count. After that a loss is worth nothing for your taxes.",
      "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss that counts.",
      "A loss comes off gains of the same kind only, of this year or another. For that it has to be in your tax return.",
      "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. A loss can bring you under that.",
      "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.",
      "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
    ],
  },
  australia: {
    subtitle:
      "Selling a coin at a loss can lower your taxes on gains in Australia. Here is what you could sell. Nothing is sold.",
    notes: [
      "The tax year ends on June 30. A sale has to happen by then to count for this one.",
      "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss.",
      "A loss only comes off gains, never off your salary. What is left counts in later years.",
      "Losses come off before the discount of 50% is taken. So against gains on coins you kept for 12 months or more, a loss saves you half as much.",
      "Don't sell a coin and buy it back soon only for the tax. The ATO can refuse such a loss.",
      "Purchases count at the Reserve Bank of Australia's rate of their day, or at an average of several central banks before 2023. Today's price counts at its latest rate.",
      "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.",
    ],
  },
};

function UnknownCost() {
  const tr = useTr();
  return (
    <Notice tone="info">
      {tr(
        "Some of your coins or sales have no purchase written down. Nobody knows what those made or lost, so they aren't counted here."
      )}
    </Notice>
  );
}

function Loading({ error }: { error: Error | null }) {
  const tr = useTr();
  if (error) return <Notice tone="error">{tr.any(error.message)}</Notice>;
  return <Skeleton className="h-96" />;
}

function UsLosses() {
  const tr = useTr();
  const year = new Date().getUTCFullYear();
  const coins = useApi<{ data: Coin[] }>("/api/what-if");
  const taxes = useApi<{ data: TaxReport }>(`/api/tax-report?year=${year}`);
  if (!coins.data || !taxes.data) {
    return <Loading error={(!coins.data && coins.error) || taxes.error} />;
  }
  const all = coins.data.data;
  const report = taxes.data.data;
  // Without sales this year the report is about an earlier one.
  const sales = report.year === year ? report.lots : [];
  const gainSoFar = addUpLots(sales).gainUsd;
  const rows = all.flatMap((item) => {
    const part = partWithMostLoss(item);
    if (part <= 0) return [];
    const { amount, receivedUsd, shortUsd, longUsd } = sellPart(item, part, today());
    const terms = [
      shortUsd !== null && tr("Short-term {0}", tr.dollarGain(shortUsd)),
      longUsd !== null && tr("Long-term {0}", tr.dollarGain(longUsd)),
    ].filter(Boolean);
    const loss = -((shortUsd ?? 0) + (longUsd ?? 0));
    const { coin, held } = item;
    return [{ coin, held, amount, received: receivedUsd, loss, note: terms.join(" · ") }];
  });
  const isUnknown =
    sales.some((lot) => lot.gainUsd === null) ||
    all.some((item) => sellPart(item, 1, today()).unknownUsd > 0);
  return (
    <>
      {isUnknown && <UnknownCost />}
      <LossSheet
        rows={rows}
        currency="USD"
        uses={(loss) => {
          const { againstGains, againstIncome, later } = spreadLoss(loss, gainSoFar);
          return [
            {
              label: tr("Against this year's gains"),
              amount: againstGains,
              note:
                gainSoFar > 0
                  ? tr("Your sales in {0} made {1} so far", year, tr.dollars(gainSoFar))
                  : tr("Your sales in {0} made no gain so far", year),
            },
            {
              label: tr("Against other income"),
              amount: againstIncome,
              note: tr("Such as your salary. Up to $3,000 a year, with losses you already took."),
            },
            {
              label: tr("Left for later years"),
              amount: later,
              note: tr("It counts the same way in the next years"),
            },
          ];
        }}
      />
    </>
  );
}

function PooledLosses({ method }: { method: PoolMethod }) {
  const tr = useTr();
  const { data, error } = useApi<{ data: PooledSales }>(`/api/what-if?method=${method}`);
  if (!data) return <Loading error={error} />;
  const { coins, currency, yearGain } = data.data;
  const isUk = method === "uk";
  const year = nameTaxYear(taxYearOf(today(), method), method);
  const rows = coins.flatMap(({ coin, outcomes, isRecent }) => {
    const best = mostLoss(outcomes);
    if (!best) return [];
    const held = Math.max(...outcomes.map((o) => o.amount));
    // Someone who has none of it left can't be told to have bought it back.
    const isDoubtful = !isUk && isRecent && best.amount < held;
    const note = isDoubtful
      ? tr("You bought some within the last 30 days, so this loss may not count right away.")
      : undefined;
    return [{ coin, held, amount: best.amount, received: best.received, loss: -best.gain, note }];
  });
  const soFar =
    yearGain > 0
      ? tr("Your sales in {0} made {1} so far", year, tr.dollars(yearGain, currency))
      : tr("Your sales in {0} made no gain so far", year);
  return (
    <>
      {coins.some(({ outcomes }) => outcomes.some((o) => o.unknown > 0)) && <UnknownCost />}
      <LossSheet
        rows={rows}
        currency={currency}
        uses={(loss) => {
          const { againstGains, counts, later } = spreadPooledLoss(loss, yearGain, method);
          return [
            { label: tr("Against this year's gains"), amount: againstGains, note: soFar },
            isUk
              ? {
                  label: tr("Of that, above the tax-free part"),
                  amount: counts,
                  note: tr("The first £3,000 of gains is tax-free, so only this lowers your tax."),
                }
              : {
                  label: tr("Less income to pay tax on"),
                  amount: counts,
                  note: tr("Only half of a gain counts as income, and so half of the loss."),
                },
            {
              label: isUk ? tr("Left for later years") : tr("Left for other years"),
              amount: later,
              note: isUk
                ? tr("It comes off gains above £3,000 in the next years")
                : tr("It comes off gains of the three years before, or any later year"),
            },
          ];
        }}
      />
    </>
  );
}

function LotLosses({ method }: { method: LotMethod }) {
  const tr = useTr();
  const { data, error } = useApi<{ data: LotSales }>(`/api/what-if?method=${method}`);
  if (!data) return <Loading error={error} />;
  const { coins, currency, soFar } = data.data;
  const isGerman = method === "germany";
  const day = today();
  const year = taxYearOf(day, method);
  const name = nameTaxYear(year, method);
  const words = AGE_WORDS[method];
  const rows = coins.flatMap((item) => {
    const part = partWithMostLoss(item, (boughtOn) => isCounted(boughtOn, day, method));
    if (part <= 0) return [];
    const { amount, receivedUsd, shortUsd, longUsd } = sellPart(item, part, day);
    const terms = [
      shortUsd !== null && tr(words.short, tr.dollarGain(shortUsd, currency)),
      longUsd !== null && tr(words.long, tr.dollarGain(longUsd, currency)),
    ].filter(Boolean);
    const loss = -((shortUsd ?? 0) + (isGerman ? 0 : (longUsd ?? 0)));
    const { coin, held } = item;
    return [{ coin, held, amount, received: receivedUsd, loss, note: terms.join(" · ") }];
  });
  const gainSoFar = isGerman
    ? countGermany(soFar, year).net
    : soFar.shortGains + soFar.longGains - soFar.shortLosses - soFar.longLosses;
  return (
    <>
      {coins.some((item) => sellPart(item, 1, day).unknownUsd > 0) && <UnknownCost />}
      <LossSheet
        rows={rows}
        currency={currency}
        uses={(loss) => {
          const { againstGains, counts, later } = spreadLotLoss(loss, soFar, year, method);
          return [
            {
              label: tr("Against this year's gains"),
              amount: againstGains,
              note:
                gainSoFar > 0
                  ? tr("Your sales in {0} made {1} so far", name, tr.dollars(gainSoFar, currency))
                  : tr("Your sales in {0} made no gain so far", name),
            },
            {
              label: tr("Less income to pay tax on"),
              amount: counts,
              note: isGerman
                ? tr("Under {0} nothing is taxed anyway.", tr.dollars(germanLimit(year), currency))
                : tr("Less than the loss when it comes off gains that get the discount."),
            },
            {
              label: isGerman ? tr("Left for other years") : tr("Left for later years"),
              amount: later,
              note: isGerman
                ? tr("It comes off gains of the same kind only")
                : tr("It counts the same way in the next years"),
            },
          ];
        }}
      />
    </>
  );
}

/** Coins that are worth less than they cost, and what selling them would do for someone's taxes. */
export function LossesView() {
  const tr = useTr();
  const [method, setMethod] = useTaxMethod();
  const { subtitle, notes } = PAGES[method];
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader title={tr("Losses you could use")} subtitle={tr(subtitle)} />
      <CountryChoice method={method} onChoose={setMethod} />
      {method === "first" ? (
        <UsLosses />
      ) : isPoolMethod(method) ? (
        <PooledLosses key={method} method={method} />
      ) : (
        <LotLosses key={method} method={method} />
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
