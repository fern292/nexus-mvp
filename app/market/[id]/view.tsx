"use client";

import { useTr } from "@/components/Language";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { AddToPortfolio } from "@/components/AddToPortfolio";
import { AlertForm } from "@/components/AlertForm";
import { CoinNote } from "@/components/CoinNote";
import { CoinSafety } from "@/components/CoinSafety";
import { MarkLegend, ValueChart } from "@/components/charts";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { PositionPanel } from "@/components/PositionPanel";
import { RangePicker } from "@/components/RangePicker";
import { ShareLink } from "@/components/ShareLink";
import { LookingAround, useSignInFirst } from "@/components/SignIn";
import {
  cardClass,
  Change,
  linkClass,
  Notice,
  Panel,
  primaryButton,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { describe } from "@/lib/alert-text";
import {
  api,
  errorMessage,
  type CoinDetails,
  type CoinPage,
  type MarketCoin,
  type SafetyAnswer,
} from "@/lib/client-api";
import { LARGEST_COIN, largeAsPath } from "@/lib/as-large-as";
import { regularQuestion } from "@/lib/buying-regularly";
import { bumpyPath } from "@/lib/bumps";
import { pairPath } from "@/lib/convert";
import { PRICE_BOX } from "@/lib/price-box";
import { profitPath } from "@/lib/profit";
import { coinQuestion } from "@/lib/had-bought";
import { WordLabel } from "@/components/WordLabel";
import { every } from "@/lib/in-use";
import { formatAmount } from "@/lib/format";
import { placeMarks } from "@/lib/chart-marks";
import type { Range } from "@/lib/history";
import type { Purchase } from "@/lib/position";
import { changePath, findOldCoin } from "@/lib/old-coins";
import { coinPath, useMarketPicks } from "@/lib/use-market";

const RANGE_WORDS: Record<Range, string> = {
  "1D": "in a day",
  "1W": "in a week",
  "1M": "in a month",
  "1Y": "in a year",
};

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function PriceChart({
  path,
  coin,
  purchases,
}: {
  path: string;
  coin: MarketCoin;
  purchases: Purchase[];
}) {
  const tr = useTr();
  const [range, setRange] = useState<Range>("1W");
  const { data, error } = useQuery({
    queryKey: [path, "history", range],
    queryFn: () =>
      api<{ range: Range; points: Array<{ at: string; usd: number }> }>(
        `${path}/history?range=${range}`
      ),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
  const points = data?.points.map((p) => ({ at: p.at, totalUsd: p.usd })) ?? [];
  const change =
    points.length > 1 ? (points[points.length - 1].totalUsd / points[0].totalUsd - 1) * 100 : null;

  // Only the day of a purchase is known, which says nothing on a line of one day.
  // Rewards come in every few days, and would cover the line.
  const traded = purchases.filter((p) => !p.isReward);
  const marks = data && data.range !== "1D" ? placeMarks(points, traded) : [];
  const [openedAt] = useState(() => Date.now());
  const hasLater =
    marks.length === 0 &&
    range !== "1Y" &&
    traded.some((p) => new Date(p.boughtOn).getTime() > openedAt - YEAR_MS);

  return (
    <section className={`${cardClass} pb-4 lg:col-span-2`} aria-label={tr("Price")}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div>
          <p className="text-[clamp(1.75rem,6vw,2.5rem)] font-medium leading-tight tabular-nums">
            {coin.price === null ? tr("No price") : tr.price(coin.price)}
          </p>
          {data && change !== null && (
            <p className="flex items-baseline gap-2 font-medium">
              <Change percent={change} />
              <span className="text-[0.9375rem] font-normal text-mute">
                {tr(RANGE_WORDS[data.range])}
              </span>
            </p>
          )}
        </div>
        <RangePicker chosen={range} onChoose={setRange} />
      </div>
      <div className="mt-4 px-3 sm:px-4">
        {error && !data ? (
          <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
        ) : !data ? (
          <div className="mx-2 h-60 animate-pulse rounded-xl bg-raised" />
        ) : points.length < 2 ? (
          <p className="px-5 py-16 text-center text-mute">
            {tr("Nobody recorded prices for this coin in that time.")}
          </p>
        ) : (
          <ValueChart points={points} range={data.range} isPrice marks={marks} />
        )}
      </div>
      {marks.length > 0 && (
        <div className="px-5 pt-3 sm:px-6">
          <MarkLegend marks={marks} />
        </div>
      )}
      <div className="flex flex-wrap gap-x-6 gap-y-2 px-5 pt-3 text-sm sm:px-6">
        <Link href={regularQuestion(coin.id ?? coin.contract)} className={linkClass}>
          {tr("What if you had bought it regularly?")}
        </Link>
        <Link href={coinQuestion(coin.id ?? coin.contract)} className={linkClass}>
          {tr("What if you had bought it years ago?")}
        </Link>
        <Link href={bumpyPath(coin.id ?? coin.contract)} className={linkClass}>
          {tr("How bumpy is it?")}
        </Link>
        {coin.price !== null && (
          <Link
            href={profitPath({
              code: tr.currency.code,
              buy: Number((coin.price * tr.currency.perUsd).toPrecision(6)),
            })}
            className={linkClass}
          >
            {tr("Work out your profit")}
          </Link>
        )}
        {coin.marketCap !== null && coin.id !== LARGEST_COIN && (
          <Link href={largeAsPath(coin.id ?? coin.contract)} className={linkClass}>
            {tr("What if it was as large as Bitcoin?")}
          </Link>
        )}
        <Link
          href={`/market/compare?a=${encodeURIComponent(coin.id ?? coin.contract)}`}
          className={linkClass}
        >
          {tr("Compare with another coin")}
        </Link>
        <a href={`${path}/file`} download className={linkClass}>
          {tr("Download every daily price")}
        </a>
        <Link href={pairPath(coin.id ?? coin.contract, tr.currency.code)} className={linkClass}>
          {tr("Turn it into euros, pesos and more")}
        </Link>
        {coin.isTop && coin.id && (
          <Link
            href={`${PRICE_BOX}?${new URLSearchParams({ coin: coin.id })}`}
            className={linkClass}
          >
            {tr("Show this price on your website")}
          </Link>
        )}
        <Link href="/guides/how-to-read-a-price-chart" className={linkClass}>
          {tr("How to read a price chart")}
        </Link>
      </div>
      {data && hasLater && (
        <div className="px-5 pt-3 text-sm sm:px-6">
          <button onClick={() => setRange("1Y")} className={linkClass}>
            {tr("Show when you bought or sold")}
          </button>
        </div>
      )}
    </section>
  );
}

const date = (at: string, locale: string) =>
  // The same day everywhere, as the server writes it before the browser does.
  new Date(at).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

function KeyNumbers({ coin, details }: { coin: MarketCoin; details?: CoinDetails | null }) {
  const tr = useTr();
  const since = (price: number) =>
    coin.price === null ? null : <Change percent={(coin.price / price - 1) * 100} />;
  const facts: Array<[string, React.ReactNode, React.ReactNode?]> = [
    ["Last hour", <Change key="1h" percent={coin.change1h} />],
    ["Last 24 hours", <Change key="24h" percent={coin.change24h} />],
    ["Last 7 days", <Change key="7d" percent={coin.change7d} />],
    ["Market cap", tr.usdShort(coin.marketCap)],
    ["24h volume", tr.usdShort(coin.volume24h)],
    ["Circulating supply", coin.supply === null ? "—" : formatAmount(coin.supply)],
  ];
  if (details) {
    const { maxSupply, dilutedValue, high, low } = details;
    if (maxSupply) {
      facts.push([
        "Maximum supply",
        maxSupply === "none" ? tr("No limit") : formatAmount(maxSupply),
      ]);
    }
    if (dilutedValue) facts.push(["Fully diluted value", tr.usdShort(dilutedValue)]);
    if (high) facts.push(["Highest ever", tr.price(high.price), since(high.price)]);
    if (low) facts.push(["Lowest ever", tr.price(low.price), since(low.price)]);
  }
  return (
    <Panel title={tr("Key numbers")}>
      <dl className="space-y-3 text-[0.9375rem]">
        {facts.map(([label, value, change]) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="text-mute">
              <WordLabel label={label} />
              {label === "Highest ever" && details?.high && (
                <span className="block text-sm">{date(details.high.at, tr.locale)}</span>
              )}
              {label === "Lowest ever" && details?.low && (
                <span className="block text-sm">{date(details.low.at, tr.locale)}</span>
              )}
            </dt>
            <dd className="text-right font-medium tabular-nums">
              {value}
              {change && <span className="block text-sm">{change}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function Contract({ network, address }: { network: string; address: string }) {
  const tr = useTr();
  const [isCopied, setIsCopied] = useState(false);
  return (
    <li className="flex items-center gap-3 text-[0.9375rem]">
      <span className="min-w-0 flex-1">
        <span className="block text-mute">{network}</span>
        <span className="block break-all font-mono text-sm">{address}</span>
      </span>
      <button
        onClick={() =>
          navigator.clipboard.writeText(address).then(
            () => setIsCopied(true),
            () => setIsCopied(false)
          )
        }
        aria-label={tr("Copy the address on {0}", network)}
        className={quietButton}
      >
        {isCopied ? tr("Copied") : tr("Copy")}
      </button>
    </li>
  );
}

function About({ coin, details }: { coin: MarketCoin; details: CoinDetails }) {
  const tr = useTr();
  const [isOpen, setIsOpen] = useState(false);
  const { about, categories, links, contracts } = details;
  const shown = isOpen ? about : about.slice(0, 1);
  return (
    <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-3">
      <Panel title={tr("About {0}", coin.name)} className="lg:col-span-2">
        <div className="space-y-4">
          {about.length === 0 && (
            <p className="text-mute">{tr("Nobody has described this coin yet.")}</p>
          )}
          {shown.map((text, i) => (
            <p
              key={i}
              className="max-w-prose break-words text-[0.9375rem] leading-relaxed text-soft"
            >
              {text}
            </p>
          ))}
          {about.length > 1 && (
            <button onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} className={linkClass}>
              {isOpen ? tr("Show less") : tr("Read more")}
            </button>
          )}
          {categories.length > 0 && (
            <ul aria-label={tr("Categories")} className="flex flex-wrap gap-2">
              {categories.map((name) => (
                <li key={name} className="rounded-full bg-raised px-3 py-1 text-sm text-soft">
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>
      <div className="space-y-4 sm:space-y-5">
        {links.length > 0 && (
          <Panel title={tr("Links")}>
            <ul className="flex flex-wrap gap-x-5 gap-y-3 text-[0.9375rem]">
              {links.map(({ label, url }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noreferrer nofollow" className={linkClass}>
                    {tr(label)}
                  </a>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        {contracts.length > 0 && (
          <Panel title={tr("Contract addresses")}>
            <ul className="space-y-3">
              {contracts.map((contract) => (
                <Contract key={contract.network} {...contract} />
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}

export function CoinView({
  id,
  from = "market",
}: {
  id: string;
  /** The page to lead back to. */
  from?: "market" | "portfolio";
}) {
  const tr = useTr();
  const path = `/api/market/coins/${encodeURIComponent(id)}`;
  const page = useQuery({
    queryKey: ["/api/market/coins", id],
    queryFn: () => api<{ data: CoinPage }>(path),
    refetchInterval: every(2 * 60_000),
  });
  const details = useQuery({
    queryKey: [path, "details"],
    queryFn: () => api<{ data: CoinDetails | null }>(`${path}/details`),
    staleTime: 60 * 60_000,
    // The service that knows only answers so often. It is asked again until it did.
    refetchInterval: (query) => (query.state.data?.data === null ? 30_000 : false),
    enabled: Boolean(page.data?.data.coin.id),
  });
  const safety = useQuery({
    queryKey: [path, "safety"],
    queryFn: () => api<{ data: SafetyAnswer }>(`${path}/safety`),
    staleTime: 60 * 60_000,
    refetchInterval: (query) => (query.state.data?.data.state === "later" ? 30_000 : false),
    // Where its contract is comes with the details, which are then only asked for once.
    enabled: Boolean(page.data) && !details.isLoading,
  });
  const { byContract, alertCounts, watch, error } = useMarketPicks();
  const { isSignedIn, first, signIn } = useSignInFirst();
  const [open, setOpen] = useState<"portfolio" | "alert" | null>(null);
  const [message, setMessage] = useState("");

  const back = (
    <Link href={`/${from}`} className={`${linkClass} inline-flex items-center gap-1`}>
      <Icon name="down" className="h-4 w-4 rotate-90" />
      {from === "portfolio" ? tr("Portfolio") : tr("Market Watch")}
    </Link>
  );
  if (!page.data) {
    return (
      <div className="space-y-5">
        {back}
        {page.error ? (
          <Notice tone="error">{tr.any(errorMessage(page.error))}</Notice>
        ) : (
          <Skeleton className="h-96" />
        )}
      </div>
    );
  }

  const { coin, held, purchases, note, sellWhen, remindAt } = page.data.data;
  const old = findOldCoin(coin.contract);
  const isWatched = Boolean(byContract.get(coin.contract)?.isWatched);
  const alerts = alertCounts.get(coin.contract) ?? 0;
  const found = safety.data?.data;
  const isDanger = found?.state === "checked" && found.safety.level === "danger";
  const check = found && <CoinSafety name={coin.name} answer={found} />;
  return (
    <div className="space-y-4 sm:space-y-5">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <TokenMark contract={coin.contract} coinId={coin.id} className="h-12 w-12" />
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold">{coin.name}</h1>
            <p className="text-mute">
              {coin.symbol}
              {coin.rank !== null && tr(" · Number {0} by market cap", coin.rank)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() =>
              first(() => watch.mutate({ contract: coin.contract, isWatched: !isWatched }))
            }
            aria-pressed={isWatched}
            className={secondaryButton}
          >
            <Icon
              name="star"
              className={`h-5 w-5 ${isWatched ? "text-warn [&>path]:fill-current" : ""}`}
            />
            {tr("Watch")}
          </button>
          <button onClick={() => first(() => setOpen("alert"))} className={secondaryButton}>
            <Icon name="bell" className={`h-5 w-5 ${alerts ? "text-warn" : ""}`} />
            {alerts ? tr("Alerts: {0}", alerts) : tr("Set an alert")}
          </button>
          <button onClick={() => first(() => setOpen("portfolio"))} className={primaryButton}>
            <Icon name="plus" className="h-5 w-5" />
            {tr("Add to portfolio")}
          </button>
          {/* One that someone added is only there for them. */}
          {from !== "portfolio" && coin.isTop && (
            <ShareLink
              path={coinPath(coin)}
              title={tr("{0} ({1}) price and chart", coin.name, coin.symbol)}
            />
          )}
        </div>
      </div>
      {message && <Notice tone="info">{tr.any(message)}</Notice>}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {isDanger && check}
      {(held || purchases.length > 0) && (
        <PositionPanel coin={coin} held={held} purchases={purchases} />
      )}
      {held && old && (
        <Notice tone="info">
          {tr("Do you still have the old {0}?", old.before[0])} {tr(old.text)}{" "}
          <Link href={changePath(old)} className={linkClass}>
            {tr("How to swap it safely")}
          </Link>
        </Notice>
      )}
      <LookingAround />
      {signIn}
      {isSignedIn && <CoinNote coin={coin} note={note} sellWhen={sellWhen} remindAt={remindAt} />}
      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-3">
        <PriceChart path={path} coin={coin} purchases={purchases} />
        <KeyNumbers coin={coin} details={details.data?.data} />
      </div>
      {!isDanger && check}
      {details.data?.data ? (
        <About coin={coin} details={details.data.data} />
      ) : details.isLoading ? (
        <Skeleton className="h-40" />
      ) : coin.id ? (
        <p className="text-mute">
          {tr("More about this coin can't be read just now. It will appear here once it can.")}
        </p>
      ) : (
        <p className="text-mute">
          {tr.rich(
            "CoinGecko doesn't list this token, so there is nothing more to say about it. Its contract address is {0}.",
            <span className="break-all font-mono text-sm">{coin.contract}</span>
          )}
        </p>
      )}
      <p className="text-sm text-mute">
        {tr.rich(
          "Numbers and descriptions by <0>CoinGecko</0>, and the price history by DefiLlama.",
          (s) => (
            <a
              href={
                coin.id
                  ? `https://www.coingecko.com/en/coins/${encodeURIComponent(coin.id)}`
                  : "https://www.coingecko.com"
              }
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              {s}
            </a>
          )
        )}
      </p>
      {open === "alert" && (
        <Dialog title={tr("Alert for {0}", coin.name)} onClose={() => setOpen(null)}>
          <AlertForm
            coin={{ ...coin, priceUsd: coin.price, listed: true }}
            onClose={() => setOpen(null)}
            onCreated={(alert) => setMessage(`Alert set: ${describe(alert)}.`)}
          />
        </Dialog>
      )}
      {open === "portfolio" && (
        <AddToPortfolio
          coin={coin}
          onClose={() => setOpen(null)}
          onAdded={(portfolio) => setMessage(`Added ${coin.name} to ${portfolio}.`)}
        />
      )}
    </div>
  );
}
