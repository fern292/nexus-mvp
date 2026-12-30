"use client";

import { useTr } from "@/components/Language";
import Link from "next/link";
import { useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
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
import { type TaxReport, useApi } from "@/lib/client-api";
import { DOLLARS } from "@/lib/currency";
import { BRAZIL_LIMIT, countBrazil } from "@/lib/brazil";
import { countFrance, FRENCH_LIMIT } from "@/lib/france";
import { taxGuideOf } from "@/lib/guides/tax-guides";
import { countAustralia, countGermany, countIberia, splitByAge } from "@/lib/lot-rules";
import {
  addUpLots,
  addUpRewards,
  countDisposals,
  DOLLAR_NOTE,
  isLotMethod,
  isOwnMoneyOnly,
  type LotMethod,
  METHOD_CURRENCY,
  METHOD_NOTES,
  nameTaxYear,
  RATE_NOTES,
  splitGains,
  SWAP_NOTE,
  type TaxMethod,
} from "@/lib/tax-report";
import { useTaxMethod } from "@/lib/use-tax-method";

const STEP = 50;
type Lot = TaxReport["lots"][number];

const METHODS: Array<{ value: TaxMethod; label: string }> = [
  { value: "first", label: "First bought, first sold" },
  { value: "average", label: "Average cost" },
  { value: "uk", label: "UK rules" },
  { value: "germany", label: "German rules" },
  { value: "australia", label: "Australian rules" },
  { value: "spain", label: "Spanish rules" },
  { value: "france", label: "French rules" },
  { value: "portugal", label: "Portuguese rules" },
  { value: "brazil", label: "Brazilian rules" },
];

/** Those that aren't named after a currency. */
const TITLES: Partial<Record<TaxMethod, string>> = {
  average: "Tax report at average cost",
  uk: "UK tax report",
  germany: "German tax report",
  australia: "Australian tax report",
  spain: "Spanish tax report",
  france: "French tax report",
  portugal: "Portuguese tax report",
  brazil: "Brazilian tax report",
};

const FIRST_SUBTITLE =
  "What you made by selling, where the coins you bought first are sold first, and what came in as rewards.";
const AVERAGE_SUBTITLE =
  "What you made by selling, where each coin cost the average of all you had, and what came in as rewards.";
const SUBTITLES: Partial<Record<TaxMethod, string>> = {
  average: AVERAGE_SUBTITLE,
  brazil: AVERAGE_SUBTITLE,
  uk: "What you made by selling, matched with your purchases the way HMRC wants it, and what came in as rewards.",
  france:
    "What you made by selling, where all your coins count as one, and what came in as rewards.",
};

const UNKNOWN_NOTE =
  "No purchase before these sales is written down, so they aren't in the totals. Open the coin and add when you bought it.";

/** What the UK matched a sale with, in words. */
const RULES = {
  "same day": "Cost of those bought the same day",
  "30 days": "Cost of those bought on {0}, within 30 days after",
  pool: "Average cost of the others",
};

function LotRow({ lot, currency }: { lot: Lot; currency: string }) {
  const tr = useTr();
  const {
    coin,
    amount,
    boughtOn,
    soldOn,
    receivedUsd,
    costUsd,
    gainUsd,
    place,
    movedFrom,
    isAssumed,
    rule,
    whole,
  } = lot;
  return (
    <li className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0">
      <TokenMark contract={coin.contract} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/portfolio/${encodeURIComponent(coin.contract)}`}
          className="block rounded font-semibold hover:underline"
        >
          {tr.amount(amount)} {coin.symbol || coin.name}
        </Link>
        <p className="text-sm text-mute">
          {boughtOn && !rule && <>{tr("Bought {0},", tr.day(boughtOn))} </>}
          {boughtOn && !rule ? tr("sold") : tr("Sold")} {tr.day(soldOn)}
          {place && <> {tr("in {0}", place)}</>}
        </p>
        {rule && (
          <p className="text-sm text-mute">{tr(RULES[rule], boughtOn && tr.day(boughtOn))}</p>
        )}
        {whole && (
          <p className="text-sm text-mute">
            {tr(
              "All your coins were worth {0} then, and had cost {1}",
              tr.dollars(whole.worth, currency),
              tr.dollars(whole.paid, currency)
            )}
          </p>
        )}
        {movedFrom && (
          <p className="text-sm text-mute">
            {tr(
              "Bought in {0} and moved{1}",
              movedFrom,
              isAssumed && tr(", as far as Folioheron can tell")
            )}
          </p>
        )}
      </div>
      <div className="shrink-0 text-right tabular-nums">
        <p className="font-medium">
          {gainUsd === null ? (
            "—"
          ) : (
            <Change percent={gainUsd} text={tr.dollarGain(gainUsd, currency)} />
          )}
        </p>
        <p className="text-sm text-mute">
          {tr.dollars(receivedUsd, currency)}
          {costUsd !== null && <> − {tr.dollars(costUsd, currency)}</>}
        </p>
      </div>
    </li>
  );
}

function Lots({
  title,
  note,
  lots,
  currency,
}: {
  title: string;
  note: string;
  lots: Lot[];
  currency: string;
}) {
  const tr = useTr();
  const [shown, setShown] = useState(STEP);
  if (lots.length === 0) return null;
  return (
    <Panel title={title}>
      <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">{note}</p>
      <ul>
        {lots.slice(0, shown).map((lot, i) => (
          <LotRow key={i} lot={lot} currency={currency} />
        ))}
      </ul>
      {lots.length > shown && (
        <button onClick={() => setShown(shown + STEP)} className={`${secondaryButton} mt-3 w-full`}>
          {tr("Show more")}
        </button>
      )}
    </Panel>
  );
}

/** Sales at a loss with a purchase of the same coin close by. */
function BuyBacks({ report, note }: { report: TaxReport; note: string }) {
  const tr = useTr();
  const { buyBacks, currency } = report;
  if (buyBacks.length === 0) return null;
  return (
    <Panel title={tr("Sold at a loss and bought within 30 days")}>
      <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">{tr(note)}</p>
      <ul>
        {buyBacks.map(({ coin, soldOn, lossUsd, boughtOn }) => (
          <li
            key={`${coin.contract} ${soldOn}`}
            className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
          >
            <TokenMark contract={coin.contract} />
            <div className="min-w-0 flex-1">
              <Link
                href={`/portfolio/${encodeURIComponent(coin.contract)}`}
                className="block rounded font-semibold hover:underline"
              >
                {coin.name}
              </Link>
              <p className="text-sm text-mute">
                {tr(
                  "Sold {0}, bought {1}",
                  tr.day(soldOn),
                  tr.list(boughtOn.map((day) => tr.day(day)))
                )}
              </p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">
              <Change percent={-lossUsd} text={tr.dollarGain(-lossUsd, currency)} />
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** What came in as a reward, which most countries look at apart from sales. */
function Rewards({
  report,
  note,
  yearName = String(report.year),
}: {
  report: TaxReport;
  note: string;
  yearName?: string;
}) {
  const tr = useTr();
  const { currency } = report;
  const rewards = addUpRewards(report.rewards);
  const income = rewards.reduce((sum, r) => sum + r.usd, 0);
  if (rewards.length === 0) return null;
  return (
    <Panel title={tr("Rewards and staking")}>
      <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
        {tr(note, tr.dollars(income, currency), yearName)}{" "}
        <Link href="/guides/what-is-staking" className={linkClass}>
          {tr("What is staking?")}
        </Link>
      </p>
      <ul>
        {rewards.map(({ coin, amount, usd, times }) => (
          <li
            key={coin.contract}
            className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
          >
            <TokenMark contract={coin.contract} />
            <div className="min-w-0 flex-1">
              <Link
                href={`/portfolio/${encodeURIComponent(coin.contract)}`}
                className="block rounded font-semibold hover:underline"
              >
                {tr.amount(amount)} {coin.symbol || coin.name}
              </Link>
              <p className="text-sm text-mute">
                {times === 1 ? tr("Once") : tr("{0} times", times.toLocaleString("en-US"))}
              </p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">{tr.dollars(usd, currency)}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** What someone sold in a year, where each coin cost the average of all that were there. */
function AverageReport({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots, currency } = report;
  const known = lots.filter((l) => l.costUsd !== null);
  const { gainUsd, receivedUsd, costUsd } = addUpLots(known);
  return (
    <>
      <div className={`${cardClass} p-5`}>
        <p className="font-medium text-soft">{tr("Gain or loss in {0}", year)}</p>
        <p className="text-3xl font-medium tabular-nums">
          {known.length === 0 ? (
            <span className="text-mute">{tr("None")}</span>
          ) : (
            <Change percent={gainUsd} text={tr.dollarGain(gainUsd, currency)} />
          )}
        </p>
        {known.length > 0 && (
          <p className="mt-1 text-sm tabular-nums text-mute">
            {tr(
              "Sold for {0}, cost {1}",
              tr.dollars(receivedUsd, currency),
              tr.dollars(costUsd, currency)
            )}
          </p>
        )}
      </div>
      <Lots
        key={`unknown ${year}`}
        currency={currency}
        title={tr("Cost unknown")}
        note={tr(UNKNOWN_NOTE)}
        lots={lots.filter((l) => l.costUsd === null)}
      />
      <Lots
        key={`sales ${year}`}
        currency={currency}
        title={tr("Sales")}
        note={tr("What you sold each for, less the average of what all you had of it cost.")}
        lots={known}
      />
      <BuyBacks
        report={report}
        note="Canada doesn't count these losses right away if you still had the coin 30 days after the sale. The totals above count them in full."
      />
      <Rewards
        report={report}
        note="{0} came in as rewards in {1}, counted at what they were worth on the day. Many countries tax that as income."
      />
    </>
  );
}

/** What someone sold in a tax year of the United Kingdom, where gains and losses are told apart. */
function UkReport({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots, currency } = report;
  const known = lots.filter((l) => l.costUsd !== null);
  const { gainUsd, receivedUsd } = addUpLots(known);
  const { gainsUsd, lossesUsd } = splitGains(known);
  const count = countDisposals(lots);
  const name = nameTaxYear(year, "uk");
  const figures = [
    [
      tr("Gain or loss in {0}", name),
      gainUsd,
      count === 1 ? tr("From one sale") : tr("From {0} sales", count.toLocaleString("en-US")),
    ],
    [tr("Gains"), gainsUsd, tr("Of the sales that made something")],
    [tr("Losses"), -lossesUsd, tr("Of the sales that lost something")],
  ] as const;
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {figures.map(([label, usd, note]) => (
          <div key={label} className={`${cardClass} p-5`}>
            <dt className="font-medium text-soft">{label}</dt>
            <dd>
              <span className="block text-2xl font-medium tabular-nums">
                {known.length === 0 ? (
                  <span className="text-mute">{tr("None")}</span>
                ) : (
                  <Change percent={usd} text={tr.dollarGain(usd, currency)} />
                )}
              </span>
              <span className="mt-1 block text-sm text-mute">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <Lots
        key={`unknown ${year}`}
        currency={currency}
        title={tr("Cost unknown")}
        note={tr(UNKNOWN_NOTE)}
        lots={lots.filter((l) => l.costUsd === null)}
      />
      <Lots
        key={`sales ${year}`}
        currency={currency}
        title={tr("Sales")}
        note={tr(
          "Together these sold for {0}. All sales of a coin on one day count as one, which can take more than one line here.",
          tr.dollars(receivedUsd, currency)
        )}
        lots={known}
      />
      <Rewards
        report={report}
        note="{0} came in as rewards in {1}, counted at what they were worth on the day. HMRC usually taxes that as income."
        yearName={name}
      />
    </>
  );
}

interface Figure {
  label: string;
  /** Null when there is nothing to add up. */
  usd: number | null;
  note: string;
  /** What is taxed isn't good or bad news, so it has no color. */
  isPlain?: boolean;
}

function Figures({ figures, currency }: { figures: Figure[]; currency: string }) {
  const tr = useTr();
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {figures.map(({ label, usd, note, isPlain }) => (
        <div key={label} className={`${cardClass} p-5`}>
          <dt className="font-medium text-soft">{label}</dt>
          <dd>
            <span className="block text-2xl font-medium tabular-nums">
              {usd === null ? (
                <span className="text-mute">{tr("None")}</span>
              ) : isPlain ? (
                tr.dollars(usd, currency)
              ) : (
                <Change percent={usd} text={tr.dollarGain(usd, currency)} />
              )}
            </span>
            <span className="mt-1 block text-sm text-mute">{note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Coins given for others, in countries that don't tax that. */
function Swaps({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { swaps, currency } = report;
  if (swaps.length === 0) return null;
  return (
    <Panel title={tr("Swaps, which aren't taxed")}>
      <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">{tr(SWAP_NOTE)}</p>
      <ul>
        {swaps.map(({ day, from, to, worth }, i) => (
          <li
            key={i}
            className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
          >
            <TokenMark contract={to.coin.contract} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {tr(
                  "{0} {1} for {2} {3}",
                  tr.amount(from.amount),
                  from.coin.symbol || from.coin.name,
                  tr.amount(to.amount),
                  to.coin.symbol || to.coin.name
                )}
              </p>
              <p className="text-sm text-mute">{tr.day(day)}</p>
            </div>
            <p className="shrink-0 font-medium tabular-nums">{tr.dollars(worth, currency)}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** How each country names coins by the time they were kept, and what it does with rewards. */
const LOT_PAGES: Record<
  LotMethod,
  { short: string; long: string; longNote: string; rewards: string }
> = {
  germany: {
    short: "Kept for a year or less",
    long: "Tax-free",
    longNote: "Coins you kept for more than a year. Neither a gain nor a loss on them counts.",
    rewards:
      "{0} came in as rewards in {1}, counted at what they were worth on the day. Germany taxes that as income, unless it stays under €256 in the year with other income of that kind.",
  },
  australia: {
    short: "Kept for less than 12 months",
    long: "Kept for 12 months or more",
    longNote: "Half of what is left of these gains counts, once losses are off.",
    rewards:
      "{0} came in as rewards in {1}, counted at what they were worth on the day. Australia usually taxes that as income.",
  },
  spain: {
    short: "Sales",
    long: "Sales",
    longNote: "",
    rewards:
      "{0} came in as rewards in {1}, counted at what they were worth on the day. Spain taxes staking with your savings income.",
  },
  portugal: {
    short: "Kept for less than 365 days",
    long: "Tax-free",
    longNote: "Coins you kept for 365 days or more. Neither a gain nor a loss on them counts.",
    rewards:
      "{0} came in as rewards in {1}, counted at what they were worth on the day. Portugal usually only taxes that once you sell the coins.",
  },
};

/** What a year comes to in a country where the coins bought first go first. */
function useLotFigures({ year, lots, currency }: TaxReport, method: LotMethod): Figure[] {
  const tr = useTr();
  const money = (amount: number) => tr.dollars(amount, currency);
  const name = nameTaxYear(year, method);
  const split = splitByAge(lots);
  const hasShort = lots.some((l) => l.isLong === false);
  const hasLong = lots.some((l) => l.isLong === true);
  if (method === "germany") {
    const { net, free, taxed, limit } = countGermany(split, year);
    return [
      {
        label: tr("Kept for a year or less"),
        usd: hasShort ? net : null,
        note: tr("Counts for taxes."),
      },
      {
        label: tr("Tax-free"),
        usd: hasLong ? free : null,
        note: tr("Kept for more than a year."),
      },
      {
        label: tr("Taxed in {0}", name),
        usd: taxed,
        note:
          taxed > 0
            ? tr("From {0} on, all of it counts.", money(limit))
            : tr("Under {0} nothing is taxed.", money(limit)),
        isPlain: true,
      },
    ];
  }
  if (method === "australia") {
    const { discount, taxed, later } = countAustralia(split);
    return [
      {
        label: tr("Gain or loss in {0}", name),
        usd: hasShort || hasLong ? addUpLots(lots.filter((l) => l.isLong !== null)).gainUsd : null,
        note: tr("All sales with a known cost"),
      },
      {
        label: tr("Discount"),
        usd: discount > 0 ? -discount : null,
        note: tr("Half of the gain on coins you kept for 12 months or more, once losses are off."),
        isPlain: true,
      },
      {
        label: tr("Added to your income"),
        usd: taxed,
        note:
          later > 0
            ? tr("{0} of losses is left for later years.", money(later))
            : tr("After losses and the discount."),
        isPlain: true,
      },
    ];
  }
  const { net, free, taxed, later } = countIberia(split);
  const last = {
    label: tr("Taxed in {0}", name),
    usd: taxed,
    note:
      later > 0
        ? tr("{0} of losses found no gain this year.", money(later))
        : tr("What is left of your gains after your losses."),
    isPlain: true,
  };
  if (method === "portugal") {
    return [
      {
        label: tr("Kept for less than 365 days"),
        usd: hasShort ? net : null,
        note: tr("Counts for taxes."),
      },
      { label: tr("Tax-free"), usd: hasLong ? free : null, note: tr("Kept for 365 days or more.") },
      last,
    ];
  }
  return [
    {
      label: tr("Gains"),
      usd: hasShort ? split.shortGains : null,
      note: tr("Of the sales that made something"),
    },
    {
      label: tr("Losses"),
      usd: hasShort ? -split.shortLosses : null,
      note: tr("Of the sales that lost something"),
    },
    last,
  ];
}

/** What someone sold in a year in a country with rules of its own, by how long they had kept it. */
function LotReport({ report, method }: { report: TaxReport; method: LotMethod }) {
  const tr = useTr();
  const { year, lots, currency } = report;
  const { short, long, longNote, rewards } = LOT_PAGES[method];
  return (
    <>
      <Figures figures={useLotFigures(report, method)} currency={currency} />
      <Lots
        key={`unknown ${year}`}
        currency={currency}
        title={tr("Cost unknown")}
        note={tr(UNKNOWN_NOTE)}
        lots={lots.filter((l) => l.isLong === null)}
      />
      <Lots
        key={`short ${year}`}
        currency={currency}
        title={tr(short)}
        note={tr("What you sold them for, less what they cost.")}
        lots={lots.filter((l) => l.isLong === false)}
      />
      <Lots
        key={`long ${year}`}
        currency={currency}
        title={tr(long)}
        note={tr(longNote)}
        lots={lots.filter((l) => l.isLong === true)}
      />
      <Swaps report={report} />
      <Rewards report={report} note={rewards} yearName={nameTaxYear(year, method)} />
    </>
  );
}

/** What someone sold in a year in France, where all their coins are one. */
function FrenchReport({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots, currency, unpriced } = report;
  const { received, net, taxed } = countFrance(lots);
  const limit = tr.dollars(FRENCH_LIMIT, currency);
  const hasSales = lots.length > 0;
  return (
    <>
      {lots.some((lot) => lot.whole?.isShort) && (
        <Notice tone="info">
          {tr(
            "You sold more of some coins than you wrote down buying. What those cost is missing, so the gain here is too high. Open the coin and add when you bought it."
          )}
        </Notice>
      )}
      {unpriced.length > 0 && (
        <Notice tone="info">
          {tr(
            "Nobody has a price for {0} on some of the days you sold. They count as worth nothing here, which makes the gain too low.",
            tr.list(unpriced)
          )}
        </Notice>
      )}
      <Figures
        currency={currency}
        figures={[
          {
            label: tr("Sold for money"),
            usd: hasSales ? received : null,
            note: tr("Swaps between coins aren't in it."),
            isPlain: true,
          },
          {
            label: tr("Gain or loss in {0}", year),
            usd: hasSales ? net : null,
            note: tr("All sales of the year together"),
          },
          {
            label: tr("Taxed in {0}", year),
            usd: taxed,
            note:
              received <= FRENCH_LIMIT
                ? tr("With sales of {0} or less in a year, nothing is taxed.", limit)
                : net < 0
                  ? tr("A loss doesn't count in other years.")
                  : tr("With sales above {0} in a year, the whole gain is taxed.", limit),
            isPlain: true,
          },
        ]}
      />
      <Lots
        key={`sales ${year}`}
        currency={currency}
        title={tr("Sales")}
        note={tr("What you sold each for, less its part of what all your coins cost.")}
        lots={lots}
      />
      <Swaps report={report} />
      <Rewards
        report={report}
        note="{0} came in as rewards in {1}, counted at what they were worth on the day. France usually taxes that as income."
      />
    </>
  );
}

/** What someone sold in a year in Brazil, where each month is looked at on its own. */
function BrazilReport({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots, currency } = report;
  const known = lots.filter((l) => l.costUsd !== null);
  const months = countBrazil(lots);
  const taxed = months.reduce((sum, m) => sum + m.taxed, 0);
  const free = months.reduce((sum, m) => sum + (m.taxed > 0 ? 0 : m.gains), 0);
  const limit = tr.dollars(BRAZIL_LIMIT, currency);
  const nameMonth = (month: string) =>
    new Date(`${month}-01`).toLocaleDateString(tr.locale, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  return (
    <>
      <Figures
        currency={currency}
        figures={[
          {
            label: tr("Gain or loss in {0}", year),
            usd: known.length > 0 ? addUpLots(known).gainUsd : null,
            note: tr("All sales with a known cost"),
          },
          {
            label: tr("Tax-free"),
            usd: free > 0 ? free : null,
            note: tr("Gains of months with sales of {0} or less.", limit),
          },
          {
            label: tr("Taxed in {0}", year),
            usd: taxed,
            note: tr("Gains of the other months. Losses don't come off them."),
            isPlain: true,
          },
        ]}
      />
      {months.length > 0 && (
        <Panel title={tr("By month")}>
          <p className="mb-2 max-w-prose text-[0.9375rem] text-mute">
            {tr(
              "Brazil looks at each month on its own. This goes for coins at an exchange in Brazil or in your own wallet."
            )}
          </p>
          <ul>
            {months.map(({ month, received, gains, taxed }) => (
              <li
                key={month}
                className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold first-letter:uppercase">{nameMonth(month)}</p>
                  <p className="text-sm text-mute">
                    {tr(
                      "Sold for {0}, with gains of {1}",
                      tr.dollars(received, currency),
                      tr.dollars(gains, currency)
                    )}
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums">
                  {taxed > 0 ? tr("{0} taxed", tr.dollars(taxed, currency)) : tr("Nothing taxed")}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <Lots
        key={`unknown ${year}`}
        currency={currency}
        title={tr("Cost unknown")}
        note={tr(UNKNOWN_NOTE)}
        lots={lots.filter((l) => l.costUsd === null)}
      />
      <Lots
        key={`sales ${year}`}
        currency={currency}
        title={tr("Sales")}
        note={tr("What you sold each for, less the average of what all you had of it cost.")}
        lots={known}
      />
      <Rewards
        report={report}
        note="{0} came in as rewards in {1}, counted at what they were worth on the day. Many countries tax that as income."
      />
    </>
  );
}

function Report({ report }: { report: TaxReport }) {
  const tr = useTr();
  const { year, lots, currency } = report;
  const short = lots.filter((l) => l.isLong === false);
  const long = lots.filter((l) => l.isLong === true);
  const unknown = lots.filter((l) => l.isLong === null);
  const totals = [
    [tr("Short-term"), tr("Kept for a year or less"), short],
    [tr("Long-term"), tr("Kept for more than a year"), long],
    [tr("Together"), tr("All sales in {0} with a known cost", year), [...short, ...long]],
  ] as const;
  const assumed = lots.filter((l) => l.isAssumed).length;
  return (
    <>
      {assumed > 0 && (
        <Notice tone="info">
          {tr.rich(
            "{0} about coins that were sold somewhere else than they were bought, without a note of the move. Write the move down under <1>Purchases and sales</1> to be sure the right purchase is used.",
            assumed === 1
              ? tr("One line is")
              : tr("{0} lines are", assumed.toLocaleString("en-US")),
            (s) => (
              <Link href="/portfolio/history" className={linkClass}>
                {s}
              </Link>
            )
          )}
        </Notice>
      )}
      <dl className="grid gap-4 sm:grid-cols-3">
        {totals.map(([label, note, own]) => {
          const { gainUsd, receivedUsd, costUsd } = addUpLots([...own]);
          return (
            <div key={label} className={`${cardClass} p-5`}>
              <dt className="font-medium text-soft">{label}</dt>
              <dd>
                <span className="block text-2xl font-medium tabular-nums">
                  {own.length === 0 ? (
                    <span className="text-mute">{tr("None")}</span>
                  ) : (
                    <Change percent={gainUsd} text={tr.dollarGain(gainUsd, currency)} />
                  )}
                </span>
                <span className="mt-1 block text-sm tabular-nums text-mute">
                  {own.length === 0
                    ? note
                    : tr(
                        "Sold for {0}, cost {1}",
                        tr.dollars(receivedUsd, currency),
                        tr.dollars(costUsd, currency)
                      )}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <Lots
        key={`unknown ${year}`}
        currency={currency}
        title={tr("Cost unknown")}
        note={tr(UNKNOWN_NOTE)}
        lots={unknown}
      />
      <Lots
        key={`short ${year}`}
        currency={currency}
        title={tr("Short-term")}
        note={tr("Coins you kept for a year or less. What you sold them for, less what they cost.")}
        lots={short}
      />
      <Lots
        key={`long ${year}`}
        currency={currency}
        title={tr("Long-term")}
        note={tr("Coins you kept for more than a year. The US usually taxes these less.")}
        lots={long}
      />
      <BuyBacks
        report={report}
        note="The United States still counted such losses in December 2026, and so do the totals above. A bill in Congress would change that for sales after September 14, 2026, so check before you file."
      />
      <Rewards
        report={report}
        note="{0} came in as rewards in {1}, counted at what they were worth on the day. The US usually taxes that as income."
      />
    </>
  );
}

/** What someone sold in a year, worked out the way their country does it. */
export function TaxView() {
  const tr = useTr();
  const [year, setYear] = useState<number | null>(null);
  const [method, setMethod] = useTaxMethod();
  const isAverage = method === "average";
  const isUk = method === "uk";
  /** Null until someone chooses. The US wants dollars, and other countries their own money. */
  const [asked, setAsked] = useState<string | null>(null);
  const own = tr.currency.code;
  // The limits there are in their own money, so a report in another would say something else.
  const isFixed = isOwnMoneyOnly(method);
  const choices = isFixed
    ? [METHOD_CURRENCY[method]]
    : [...new Set([...(isUk ? [METHOD_CURRENCY.uk] : []), DOLLARS.code, own])];
  const usual = isAverage ? own : METHOD_CURRENCY[method];
  const currency = asked && choices.includes(asked) ? asked : usual;
  const isDollars = currency === DOLLARS.code;
  const names = new Intl.DisplayNames(tr.locale, { type: "currency" });
  const { data, error } = useApi<{ data: TaxReport }>(
    `/api/tax-report?${new URLSearchParams({ method, currency, ...(year !== null && { year: String(year) }) })}`
  );
  const report = data?.data;
  return (
    <div className="space-y-6">
      <Link href="/portfolio/history" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Purchases and sales")}
      </Link>
      <PageHeader
        title={tr(TITLES[method] ?? (isDollars ? "US tax report" : "Tax report"))}
        subtitle={tr(SUBTITLES[method] ?? FIRST_SUBTITLE)}
      >
        <Link href={`/guides/${taxGuideOf(method)}`} className={linkClass}>
          {tr("How do these taxes work?")}
        </Link>
        {report && report.years.length > 0 && (
          <a
            href={`/api/export?as=tax&year=${report.year}&method=${method}&currency=${report.currency}`}
            download
            className={secondaryButton}
          >
            {tr("Download {0} for Excel", nameTaxYear(report.year, method))}
          </a>
        )}
      </PageHeader>
      <div>
        <div role="group" aria-label={tr("How the cost counts")} className="flex flex-wrap gap-2">
          {METHODS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => {
                setMethod(value);
                setAsked(null);
                setYear(null);
              }}
              aria-pressed={value === method}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {tr(label)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-mute">
          {tr(
            "The United States counts the coins you bought first, and Canada the average cost. The other countries here have rules of their own."
          )}
        </p>
        {choices.length > 1 ? (
          <div role="group" aria-label={tr("Currency")} className="mt-4 flex flex-wrap gap-2">
            {choices.map((code) => (
              <button
                key={code}
                onClick={() => setAsked(code)}
                aria-pressed={code === currency}
                className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
              >
                {names.of(code)}
              </button>
            ))}
          </div>
        ) : isFixed ? null : (
          <p className="mt-2 text-sm text-mute">
            {tr.rich("For a report in another currency, choose it in <0>Settings</0>.", (s) => (
              <Link href="/settings" className={linkClass}>
                {s}
              </Link>
            ))}
          </p>
        )}
      </div>
      {report && report.years.length > 1 && (
        <div role="group" aria-label={tr("Year")} className="flex flex-wrap gap-2">
          {report.years.map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              aria-pressed={y === report.year}
              className={`${secondaryButton} aria-pressed:bg-ink aria-pressed:text-on-accent`}
            >
              {nameTaxYear(y, method)}
            </button>
          ))}
        </div>
      )}
      {error && !report ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !report ? (
        <Skeleton className="h-96" />
      ) : report.years.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "You haven't written down any sales or rewards, so there is nothing to report. Buying coins and keeping them isn't taxed."
          )}
        </p>
      ) : isUk ? (
        <UkReport report={report} />
      ) : isLotMethod(method) ? (
        <LotReport report={report} method={method} />
      ) : method === "france" ? (
        <FrenchReport report={report} />
      ) : method === "brazil" ? (
        <BrazilReport report={report} />
      ) : isAverage ? (
        <AverageReport report={report} />
      ) : (
        <Report report={report} />
      )}
      <Panel title={tr("Before you use this")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          {!isDollars && report?.currency === currency ? (
            <li>
              {tr(
                report.bank ? RATE_NOTES.bank : RATE_NOTES.average,
                names.of(currency),
                report.bank
              )}
            </li>
          ) : (
            (isAverage || isUk) && <li>{tr(DOLLAR_NOTE)}</li>
          )}
          {METHOD_NOTES[method].map((note) => (
            <li key={note}>{tr(note)}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
