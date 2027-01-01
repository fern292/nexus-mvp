"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AddToPortfolio } from "@/components/AddToPortfolio";
import { AlertForm } from "@/components/AlertForm";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark, Trend } from "@/components/icons";
import { MarketSummary } from "@/components/MarketSummary";
import { Select } from "@/components/PortfolioPicker";
import { LookingAround, useSignInFirst } from "@/components/SignIn";
import {
  cardClass,
  Change,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  primaryButton,
  quietButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { describe } from "@/lib/alert-text";
import {
  api,
  errorMessage,
  type MarketCoin,
  type MarketPick,
  type MarketTotals,
} from "@/lib/client-api";
import { TOOLS } from "@/lib/tools";
import { WORD_LIST } from "@/lib/word-list";
import { HOW_BUMPY } from "@/lib/bumps";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { TRANSACTION } from "@/lib/transaction";
import { WHICH_WALLET } from "@/lib/which-wallet";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { WRONG_ADDRESS } from "@/lib/wrong-address";
import { SCAMMED } from "@/lib/scammed";
import { CHANGE_NETWORK } from "@/lib/change-network";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { ATM } from "@/lib/atm";
import { UNSTAKE } from "@/lib/unstake";
import { LOST_DEVICE } from "@/lib/lost-device";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { INHERITED } from "@/lib/inherited";
import { TOO_GOOD } from "@/lib/too-good";
import { SEND_ABROAD } from "@/lib/send-abroad";
import { MET_ONLINE } from "@/lib/met-online";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { MOVING } from "@/lib/moving";
import { CHARITY } from "@/lib/charity";
import { CRYPTO_CARD } from "@/lib/crypto-card";
import { DIVORCE } from "@/lib/divorce";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import { RETIREMENT } from "@/lib/retirement";
import { INSURED } from "@/lib/insured";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { REAL_MESSAGE } from "@/lib/real-message";
import { TAX_LETTER } from "@/lib/tax-letter";
import { BANKRUPT } from "@/lib/exchange-bankrupt";
import { GIVE_FAMILY } from "@/lib/give-family";
import { TAKE_CRYPTO } from "@/lib/take-crypto";
import { TRUST_EXCHANGE } from "@/lib/trust-exchange";
import { FAMILY_SCAM } from "@/lib/family-scam";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { ORDER_TYPES } from "@/lib/order-types";
import { BUY_WITH_CRYPTO } from "@/lib/buy-with-crypto";
import { SELL_ALL } from "@/lib/sell-all";
import { STILL_ALIVE } from "@/lib/still-alive";
import { WALLET_ASKS } from "@/lib/wallet-asks";
import { FREE_COIN } from "@/lib/free-coin";
import { BACKUP_TEST } from "@/lib/backup-test";
import { GET_PAID } from "@/lib/get-paid";
import { HOW_MUCH } from "@/lib/how-much";
import { HALVING } from "@/lib/halving";
import { LOAN } from "@/lib/loan";
import { MONTHS } from "@/lib/months";
import { CALENDAR } from "@/lib/calendar";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { PRACTICE } from "@/lib/practice";
import { SAFETY } from "@/lib/safety-steps";
import { STAKING } from "@/lib/staking";
import { BITCOIN_SHARE } from "@/lib/bitcoin-share";
import { LIVE_OFF } from "@/lib/live-off";
import { NEW_NAMES } from "@/lib/new-names";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { FUNDS_PAGE } from "@/lib/funds";
import { MINING } from "@/lib/mining";
import { ON_THIS_DAY } from "@/lib/on-this-day";
import { MOOD } from "@/lib/mood";
import { NETWORK_FEES } from "@/lib/fee-list";
import { RECORDS } from "@/lib/record-list";
import { COINS_TO_COME } from "@/lib/supply-list";
import { STABLECOINS } from "@/lib/stable-list";
import { PRICE_BOX } from "@/lib/price-box";
import { every } from "@/lib/in-use";
import { formatAmount } from "@/lib/format";
import { CATEGORIES, categoryLabel } from "@/lib/market-categories";
import {
  COLUMNS,
  nextSort,
  searchCoins,
  sortCoins,
  type Sort,
  type SortKey,
} from "@/lib/market-sort";
import { coinPath, PICKS, useMarketPicks } from "@/lib/use-market";

const PER_PAGE = 100;
const VIEWS = [
  { key: "all", label: "All coins" },
  { key: "watched", label: "Watch list" },
  { key: "added", label: "Added by you" },
] as const;
type View = (typeof VIEWS)[number]["key"];

interface Imported {
  symbol: string;
  name: string;
  wasThere: boolean;
  isUnlisted: boolean;
  looksLike?: string;
}

/** Bring in a coin by its contract address. */
function ImportCoin({
  onDone,
  onClose,
}: {
  onDone: (coin: Imported) => void;
  onClose: () => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const [address, setAddress] = useState("");
  const add = useMutation({
    mutationFn: () => api<{ data: Imported }>("/api/market/import", "POST", { address }),
    onSuccess: async ({ data }) => {
      await queryClient.invalidateQueries({ queryKey: [PICKS] });
      onDone(data);
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add.mutate();
      }}
      className={`${cardClass} space-y-3 p-5`}
    >
      <div>
        <h2 className="text-lg font-semibold">{tr("Add a coin")}</h2>
        <p className="text-[0.9375rem] text-mute">
          {tr(
            "Paste its contract address, from Ethereum, Solana, Base, BNB Chain or another network. Take it from the project's own site, because anyone can copy a name."
          )}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          aria-label={tr("Contract address")}
          placeholder={tr("Contract address")}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className={`${inputClass} sm:flex-1`}
        />
        <div className="flex gap-2">
          <button type="submit" disabled={add.isPending} className={primaryButton}>
            {add.isPending ? tr("Looking...") : tr("Add coin")}
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            {tr("Cancel")}
          </button>
        </div>
      </div>
      {add.error && <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>}
    </form>
  );
}

/** Pages about the whole market. */
const MORE = [
  [TOOLS, "All tools"],
  [MOOD, "Is the market fearful or greedy?"],
  [BITCOIN_SHARE, "Is money moving to smaller coins?"],
  [HALVING, "When is the next Bitcoin halving?"],
  [MONTHS, "Bitcoin month by month"],
  [STAKING, "Staking calculator"],
  [LOAN, "Crypto loan calculator"],
  [LIVE_OFF, "Could I live off my coins?"],
  [HOW_MUCH, "How much should I put in?"],
  [RECORDS, "How far from their record?"],
  [COINS_TO_COME, "Which coins have many more to come?"],
  [HOW_BUMPY, "How bumpy is a coin?"],
  [NEW_NAMES, "Has my coin changed its name?"],
  [EXCHANGE_FEES, "What will my exchange charge me?"],
  [FUNDS_PAGE, "A Bitcoin fund or the coin itself?"],
  [MINING, "Is it worth mining Bitcoin at home?"],
  [ON_THIS_DAY, "Bitcoin on this day"],
  [SCAM_CHECK, "Is this a crypto scam?"],
  [SAFETY, "Crypto safety checklist"],
  [PRACTICE, "Practice with pretend money"],
  [CALENDAR, "Crypto calendar"],
  [CHECK_ADDRESS, "Check an address before you send"],
  [CHECK_WEBSITE, "Is this website real?"],
  [TRANSACTION, "What is this transaction?"],
  [WHICH_WALLET, "Which wallet suits me?"],
  [MOVE_OFF, "Move my coins off an exchange"],
  [WRONG_ADDRESS, "I sent coins to the wrong place"],
  [SCAMMED, "I was scammed, what now?"],
  [SELL_ALL, "Could I sell all of it?"],
  [STILL_ALIVE, "Is this coin still alive?"],
  [WALLET_ASKS, "What is my wallet asking me?"],
  [FREE_COIN, "Is this free coin real?"],
  [BACKUP_TEST, "Would my backup work?"],
  [CHANGE_NETWORK, "Move coins to another network"],
  [COIN_DROPPED, "My exchange is dropping my coin"],
  [ATM, "Is this crypto ATM a good deal?"],
  [UNSTAKE, "Can I get my staked coins back?"],
  [LOST_DEVICE, "My phone or wallet was lost or stolen"],
  [STUCK_PAYMENT, "My payment is stuck"],
  [INHERITED, "I inherited crypto"],
  [TOO_GOOD, "Is this interest rate too good to be true?"],
  [SEND_ABROAD, "Send money abroad"],
  [MET_ONLINE, "Someone I met online wants me to invest"],
  [ACCOUNT_LOCKED, "My exchange locked my account"],
  [MOVING, "I'm moving to another country"],
  [CHARITY, "Give crypto to charity"],
  [CRYPTO_CARD, "Is a crypto card worth it?"],
  [DIVORCE, "Crypto in a divorce"],
  [PAID_IN_CRYPTO, "I get paid in crypto for my work"],
  [RETIREMENT, "Crypto in a retirement account"],
  [INSURED, "Is my crypto insured?"],
  [SECURE_ACCOUNTS, "Secure my accounts"],
  [REAL_MESSAGE, "Is this message really from my exchange?"],
  [TAX_LETTER, "I got a letter from the tax office about crypto"],
  [BANKRUPT, "My exchange went bankrupt"],
  [GIVE_FAMILY, "Give crypto to a friend or family member"],
  [TAKE_CRYPTO, "Take crypto payments in my shop"],
  [TRUST_EXCHANGE, "Can I trust this exchange?"],
  [FAMILY_SCAM, "Someone in my family is being scammed"],
  [BORROWED_TRADING, "Trading with borrowed money"],
  [ORDER_TYPES, "Which kind of order should I use?"],
  [BUY_WITH_CRYPTO, "Buy a house or car with crypto"],
  [GET_PAID, "Get paid in crypto"],
  [NETWORK_FEES, "What does it cost to send right now?"],
  [STABLECOINS, "Are stablecoins at $1?"],
  [WORD_LIST, "What do these words mean?"],
  [PRICE_BOX, "Show a price on your own website"],
];

function CoinRow({
  coin,
  pick,
  trend,
  alerts,
  onWatch,
  onAdd,
  onAlert,
  onRemove,
}: {
  coin: MarketCoin;
  pick?: MarketPick;
  trend?: number[];
  /** How many alerts this person has on it. */
  alerts: number;
  onWatch: () => void;
  onAdd: () => void;
  onAlert: () => void;
  onRemove: () => void;
}) {
  const tr = useTr();
  const cell = "px-2 py-2.5 text-right font-mono text-sm tabular-nums whitespace-nowrap";
  const isWatched = Boolean(pick?.isWatched);
  return (
    <tr className="group border-t border-line">
      <th
        scope="row"
        className="sticky left-0 z-10 bg-panel py-2.5 pl-2 pr-3 text-left font-normal sm:pl-4"
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onWatch}
            aria-pressed={isWatched}
            aria-label={tr("Watch {0}", coin.name)}
            title={isWatched ? tr("Take off your watch list") : tr("Put on your watch list")}
            className={`-my-1 rounded-lg p-1.5 ${isWatched ? "text-warn" : "text-mute hover:text-ink"}`}
          >
            <Icon name="star" className={`h-5 w-5 ${isWatched ? "[&>path]:fill-current" : ""}`} />
          </button>
          <span className="hidden w-9 text-right font-mono text-sm tabular-nums text-mute sm:block">
            {coin.rank ?? "—"}
          </span>
          <TokenMark contract={coin.contract} coinId={coin.id} className="h-8 w-8" />
          <span className="w-24 min-w-0 sm:w-32 2xl:w-48">
            <Link
              href={coinPath(coin)}
              className="block truncate rounded text-[0.9375rem] font-semibold hover:underline"
            >
              {coin.name}
            </Link>
            <span className="block truncate text-sm text-mute">{coin.symbol}</span>
          </span>
          {/* One above the other on a phone, where the numbers need the room. */}
          <span className="-my-2 flex flex-col sm:my-0 sm:flex-row">
            <button
              onClick={onAdd}
              aria-label={tr("Add {0} to a portfolio", coin.name)}
              title={tr("Add to a portfolio")}
              className="rounded-lg p-1 sm:p-1.5 text-accent hover:bg-raised"
            >
              <Icon name="plus" className="h-5 w-5" />
            </button>
            <button
              onClick={onAlert}
              aria-label={tr(
                "Set an alert for {0}{1}",
                coin.name,
                alerts ? tr(", {0} set", alerts) : ""
              )}
              title={alerts ? tr("Set another alert. You have {0}.", alerts) : tr("Set an alert")}
              className={`rounded-lg p-1 hover:bg-raised sm:p-1.5 ${alerts ? "text-warn" : "text-accent"}`}
            >
              <Icon
                name="bell"
                className={`h-5 w-5 ${alerts ? "[&>path:first-child]:fill-current" : ""}`}
              />
            </button>
          </span>
        </div>
      </th>
      <td className={`${cell} text-[0.9375rem] font-medium`}>
        {coin.price === null ? tr("No price") : tr.price(coin.price)}
      </td>
      <td className={cell}>
        <Change percent={coin.change1h} />
      </td>
      <td className={cell}>
        <Change percent={coin.change24h} />
      </td>
      <td className={cell}>
        <Change percent={coin.change7d} />
        {trend && <Trend prices={trend} className="ml-auto mt-0.5 h-[1.375rem] w-[4.5rem]" />}
      </td>
      <td className={cell}>{tr.usdShort(coin.marketCap)}</td>
      <td className={cell}>{tr.usdShort(coin.volume24h)}</td>
      <td className={cell}>{coin.supply === null ? "—" : formatAmount(coin.supply)}</td>
      <td className="py-2.5 pr-2 text-right">
        {pick?.isImported && (
          <button
            onClick={onRemove}
            aria-label={tr("Remove {0}", coin.name)}
            title={tr("Remove from your list")}
            className="-my-1 rounded-lg p-1.5 text-mute hover:bg-raised hover:text-ink"
          >
            <Icon name="close" />
          </button>
        )}
      </td>
    </tr>
  );
}

function Empty({ view, query, category }: { view: View; query: string; category: string }) {
  const tr = useTr();
  const [title, text] = query
    ? [
        "No coins match",
        category
          ? "Try another name, or look in all categories."
          : "Try another name, or add the coin by its contract address.",
      ]
    : category
      ? [
          tr("No {0} here", tr(categoryLabel(category) ?? category)),
          "Choose another category, or all of them.",
        ]
      : view === "watched"
        ? ["Nothing on your watch list yet", "Press the star next to a coin to keep an eye on it."]
        : ["You haven't added a coin yet", "Press Add a coin and paste its contract address."];
  return (
    <div className="px-4 py-12 text-center">
      <Icon
        name={query || category ? "search" : view === "watched" ? "star" : "plus"}
        className="mx-auto h-9 w-9 text-accent"
      />
      <p className="mt-3 font-semibold">{tr.any(title)}</p>
      <p className="mt-1 text-mute">{tr(text)}</p>
    </div>
  );
}

/** Where the list was left, for whoever comes back to it from a coin's page. */
let last: { view: View; query: string; category: string; sort: Sort; page: number } = {
  view: "all",
  query: "",
  category: "",
  sort: { key: "marketCap", descending: true },
  page: 1,
};

export function MarketView() {
  const tr = useTr();
  const { data: session } = useSession();
  const market = useQuery({
    queryKey: ["/api/market"],
    queryFn: () =>
      api<{ data: MarketCoin[]; totals: MarketTotals | null; fetchedAt: number }>("/api/market"),
    // The server has new prices every five minutes, and a thousand coins are a lot to send.
    staleTime: 2 * 60_000,
    refetchInterval: every(2 * 60_000),
  });
  const trends = useQuery({
    queryKey: ["/api/market/trends"],
    queryFn: () => api<{ data: Record<string, number[]> }>("/api/market/trends"),
    // They are saved along with the first list, and then once an hour.
    enabled: market.isSuccess,
    staleTime: 30 * 60_000,
  });
  const { isReady, byContract, alertCounts, watch, remove, error } = useMarketPicks();
  const [view, setView] = useState<View>(last.view);
  const [query, setQuery] = useState(last.query);
  const [category, setCategory] = useState(last.category);
  const [sort, setSort] = useState<Sort>(last.sort);
  const [page, setPage] = useState(last.page);
  useEffect(() => {
    last = { view, query, category, sort, page };
  }, [view, query, category, sort, page]);
  const inCategory = useQuery({
    queryKey: ["/api/market/categories", category],
    queryFn: () => api<{ data: string[] }>(`/api/market/categories/${category}`),
    enabled: category !== "",
    staleTime: 60 * 60_000,
  });
  const { first, signIn } = useSignInFirst();
  const [importing, setImporting] = useState(false);
  const [adding, setAdding] = useState<MarketCoin | null>(null);
  const [alerting, setAlerting] = useState<MarketCoin | null>(null);
  const [message, setMessage] = useState<{ tone: "info" | "warning"; text: string } | null>(null);
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message?.tone !== "info") return;
    const timer = setTimeout(() => setMessage(null), 8_000);
    return () => clearTimeout(timer);
  }, [message]);

  const shown = useMemo(() => {
    const top = market.data?.data ?? [];
    const others = [...byContract.values()].flatMap((p) => p.coin ?? []);
    const members = category ? new Set(inCategory.data?.data) : null;
    const coins = [...top, ...others].filter((c) => {
      if (members && !(c.id && members.has(c.id))) return false;
      const pick = byContract.get(c.contract);
      return view === "all" || (view === "watched" ? pick?.isWatched : pick?.isImported);
    });
    return searchCoins(sortCoins(coins, sort), query);
  }, [market.data, byContract, view, category, inCategory.data, sort, query]);

  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const turnTo = (next: number) => {
    setPage(next);
    table.current?.scrollIntoView({ block: "start" });
  };
  const sortBy = (next: Sort) => {
    setSort(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("Market Watch")}
        subtitle={tr("The 1,000 largest coins, and any you add")}
      >
        <Link href="/market/today" className={secondaryButton}>
          {tr("Crypto today")}
        </Link>
        <Link href="/market/convert" className={secondaryButton}>
          {tr("Converter")}
        </Link>
        <Link href="/market/what-if" className={secondaryButton}>
          {tr("What if I had bought?")}
        </Link>
        <Link href="/market/buying-regularly" className={secondaryButton}>
          {tr("Buying regularly")}
        </Link>
        <Link href="/market/profit" className={secondaryButton}>
          {tr("Profit calculator")}
        </Link>
        <Link href="/market/as-large-as" className={secondaryButton}>
          {tr("As large as Bitcoin?")}
        </Link>
        <Link href="/market/compare" className={secondaryButton}>
          {tr("Compare two coins")}
        </Link>
        <Link href="/market/famous-wallets" className={secondaryButton}>
          {tr("Famous wallets")}
        </Link>
        <Link href={TOOLS} className={secondaryButton}>
          {tr("All tools")}
        </Link>
        <button onClick={() => first(() => setImporting(true))} className={primaryButton}>
          <Icon name="plus" />
          {tr("Add a coin")}
        </button>
      </PageHeader>
      <LookingAround />
      {signIn}
      {importing && (
        <ImportCoin
          onClose={() => setImporting(false)}
          onDone={({ name, symbol, wasThere, isUnlisted, looksLike }) => {
            setImporting(false);
            setView(wasThere ? "all" : "added");
            setCategory("");
            setQuery(wasThere ? name : "");
            setPage(1);
            if (wasThere) setMessage({ tone: "info", text: `${name} was already on the list.` });
            else if (isUnlisted) {
              setMessage({
                tone: "warning",
                text: `Added ${name || symbol}, read from Ethereum. ${
                  looksLike
                    ? `It is not ${looksLike}, though it uses the same name or symbol.`
                    : "CoinGecko doesn't list it, so make sure the address is the one you mean."
                }`,
              });
            } else setMessage({ tone: "info", text: `Added ${name}.` });
          }}
        />
      )}
      {message && (
        <div className="sticky top-4 z-20">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {market.data && view === "all" && !category && (
        <MarketSummary coins={market.data.data} totals={market.data.totals} />
      )}
      <div ref={table} className="scroll-mt-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            role="group"
            aria-label={tr("Choose what to list")}
            className="flex max-w-full self-start rounded-3xl bg-panel p-1"
          >
            {VIEWS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  const show = () => {
                    setView(key);
                    setPage(1);
                  };
                  if (key === "all") show();
                  else first(show);
                }}
                aria-pressed={view === key}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:whitespace-nowrap sm:px-4 sm:text-[0.9375rem] ${
                  view === key ? "bg-raised text-ink" : "text-mute hover:text-ink"
                }`}
              >
                {tr(label)}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label={tr("Search coins")}
            placeholder={tr("Name, symbol or contract")}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} lg:flex-1`}
          />
          <Select
            aria-label={tr("Category")}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="lg:w-52"
          >
            <option value="">{tr("All categories")}</option>
            {CATEGORIES.map(({ id, label }) => (
              <option key={id} value={id}>
                {tr(label)}
              </option>
            ))}
          </Select>
          {/* On a phone most column heads are off to the side. */}
          <div className="flex gap-2 lg:hidden">
            <Select
              aria-label={tr("Sort by")}
              value={sort.key}
              onChange={(e) => {
                const key = e.target.value as SortKey;
                sortBy({ key, descending: key !== "name" });
              }}
              className="flex-1"
            >
              {COLUMNS.map(({ key, label }) => (
                <option key={key} value={key}>
                  {tr(label)}
                </option>
              ))}
            </Select>
            <button
              onClick={() => sortBy({ ...sort, descending: !sort.descending })}
              className={secondaryButton}
            >
              {sort.key === "name"
                ? sort.descending
                  ? tr("Z to A")
                  : tr("A to Z")
                : sort.descending
                  ? tr("High to low")
                  : tr("Low to high")}
            </button>
          </div>
        </div>
        {market.error && !market.data ? (
          <Notice tone="error">{tr.any(market.error.message)}</Notice>
        ) : category && inCategory.error && !inCategory.data ? (
          <Notice tone="error">{tr.any(errorMessage(inCategory.error))}</Notice>
        ) : category && market.data && !inCategory.data ? (
          <div role="status">
            <p className="mb-3 text-mute">
              {tr("Getting this category. The first time can take up to a minute.")}
            </p>
            <Skeleton className="h-96" />
          </div>
        ) : !market.data || !isReady ? (
          <Skeleton className="h-96" />
        ) : (
          <div className="overflow-hidden rounded-3xl bg-panel">
            {shown.length === 0 ? (
              <Empty view={view} query={query.trim()} category={category} />
            ) : (
              <div
                // The names stay in place at the left, so what gets the focus has to clear them.
                className="relative scroll-pl-[15rem] overflow-x-auto lg:scroll-pl-[20rem]"
                tabIndex={0}
                role="region"
                aria-label={tr("Coins")}
              >
                <table className="w-full text-[0.9375rem]">
                  <thead>
                    <tr className="whitespace-nowrap text-xs uppercase tracking-wider text-mute">
                      {COLUMNS.map(({ key, label }) => (
                        <th
                          key={key}
                          aria-sort={
                            sort.key !== key ? "none" : sort.descending ? "descending" : "ascending"
                          }
                          className={
                            key === "name"
                              ? "sticky left-0 z-10 bg-panel px-4 text-left font-medium"
                              : "px-2 text-right font-medium"
                          }
                        >
                          <button
                            onClick={() => sortBy(nextSort(sort, key))}
                            className={`inline-flex items-center gap-1 py-3 uppercase tracking-wider hover:text-ink ${
                              sort.key === key ? "text-ink" : ""
                            } ${key === "name" ? "" : "flex-row-reverse text-right"}`}
                          >
                            <span className={key === "supply" ? "w-24 whitespace-normal" : ""}>
                              {tr(label)}
                            </span>
                            <Icon
                              name="down"
                              className={`h-3.5 w-3.5 ${sort.key === key ? "" : "invisible"} ${
                                sort.descending ? "" : "rotate-180"
                              }`}
                            />
                          </button>
                        </th>
                      ))}
                      <th>
                        <span className="sr-only">{tr("Remove")}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((coin) => {
                      const pick = byContract.get(coin.contract);
                      return (
                        <CoinRow
                          key={coin.contract}
                          coin={coin}
                          pick={pick}
                          trend={coin.id ? trends.data?.data[coin.id] : undefined}
                          alerts={alertCounts.get(coin.contract) ?? 0}
                          onAdd={() => first(() => setAdding(coin))}
                          onAlert={() => first(() => setAlerting(coin))}
                          onRemove={() => remove.mutate(coin.contract)}
                          onWatch={() =>
                            first(() =>
                              watch.mutate({ contract: coin.contract, isWatched: !pick?.isWatched })
                            )
                          }
                        />
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {market.data && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-mute">
            <p suppressHydrationWarning>
              {tr.rich(
                "Real market data by <0>CoinGecko</0>, from {1}{2}.",
                (s) => (
                  <a
                    href="https://www.coingecko.com"
                    target="_blank"
                    rel="noreferrer"
                    className={linkClass}
                  >
                    {s}
                  </a>
                ),
                tr.ago(new Date(market.data.fetchedAt)),
                session?.user.isDemo && tr(". Only your demo wallets are made up")
              )}
            </p>
            {pages > 1 && (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => turnTo(current - 1)}
                  disabled={current === 1}
                  className={quietButton}
                >
                  {tr("Previous")}
                </button>
                <span className="tabular-nums">{tr("Page {0} of {1}", current, pages)}</span>
                <button
                  onClick={() => turnTo(current + 1)}
                  disabled={current === pages}
                  className={quietButton}
                >
                  {tr("Next")}
                </button>
              </div>
            )}
            <nav
              aria-label={tr("More to look at")}
              className="flex w-full flex-wrap gap-x-5 gap-y-2"
            >
              {MORE.map(([href, label]) => (
                <Link key={href} href={href} className={linkClass}>
                  {tr(label)}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
      {alerting && (
        <Dialog title={tr("Alert for {0}", alerting.name)} onClose={() => setAlerting(null)}>
          <AlertForm
            coin={{ ...alerting, priceUsd: alerting.price, listed: true }}
            onClose={() => setAlerting(null)}
            onCreated={(alert) =>
              setMessage({ tone: "info", text: `Alert set: ${describe(alert)}.` })
            }
          />
        </Dialog>
      )}
      {adding && (
        <AddToPortfolio
          coin={adding}
          onClose={() => setAdding(null)}
          onAdded={(portfolio) =>
            setMessage({ tone: "info", text: `Added ${adding.name} to ${portfolio}.` })
          }
        />
      )}
    </div>
  );
}
