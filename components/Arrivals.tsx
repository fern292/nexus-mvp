"use client";

import { useTr } from "@/components/Language";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { walletName } from "@/components/HoldingsTable";
import { Icon, TokenMark } from "@/components/icons";
import { api, type Arrival } from "@/lib/client-api";
import { playCoins, playCoinsOnce, unlockSound } from "@/lib/coin-feedback";
import { coinSize, type CoinSize } from "@/lib/coin-size";
import { formatBalance, formatUsd } from "@/lib/format";
import { every, watchUse } from "@/lib/in-use";
import { hearsWallets } from "@/lib/live-client";
import { ETH } from "@/lib/tokens";

const look = every(60_000, 10 * 60_000);
/** Only to be sure, when Nexus is told about coins that move. */
const lookAnyway = every(10 * 60_000, 60 * 60_000);
const SHOWN_FOR_MS = 15_000;
const MAX_LINES = 3;

interface News {
  key: string;
  arrivals: Arrival[];
  isSample: boolean;
}

const sample = (amount: string, valueUsd: number): Arrival => ({
  ...ETH,
  id: "sample",
  amount,
  valueUsd,
  wallet: { address: "", label: "My wallet", ensName: null },
});
const SAMPLES: Record<CoinSize, Arrival> = {
  few: sample("25000000000000000", 39.5),
  many: sample("250000000000000000", 395),
};

const SampleContext = createContext<(size: CoinSize) => void>(() => undefined);
/** Shows what it looks and sounds like when coins arrive, marked as a sample. */
export const useSampleArrival = () => useContext(SampleContext);

/** Five coins falling onto each other. They lie still for whoever asked for less motion. */
function CoinPile() {
  const coins = [
    { x: 14, y: 40 },
    { x: 34, y: 40 },
    { x: 24, y: 33 },
    { x: 19, y: 26 },
    { x: 25, y: 19 },
  ];
  return (
    <svg viewBox="0 0 58 54" aria-hidden className="h-14 w-14 shrink-0 overflow-visible">
      {coins.map(({ x, y }, i) => (
        <g key={i} className="animate-coin-drop" style={{ animationDelay: `${i * 130}ms` }}>
          <path
            d={`M${x - 11} ${y}v5a11 4.5 0 0 0 22 0v-5Z`}
            className="fill-[#d99a3f] stroke-panel"
            strokeWidth={1.2}
          />
          <ellipse
            cx={x}
            cy={y}
            rx={11}
            ry={4.5}
            className="fill-warn stroke-panel"
            strokeWidth={1.2}
          />
        </g>
      ))}
    </svg>
  );
}

function Toast({ news, onClose }: { news: News; onClose: () => void }) {
  const tr = useTr();
  const { arrivals, isSample } = news;
  const total = arrivals.reduce((sum, a) => sum + a.valueUsd, 0);
  return (
    <div className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-3xl bg-raised p-4 shadow-2xl shadow-black/50 ring-1 ring-edge/60">
      <CoinPile />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="font-semibold">
          {arrivals.length === 1 ? tr("Coins arrived") : tr("{0} tokens arrived", arrivals.length)}
          {isSample && (
            <span className="ml-2 rounded-lg bg-panel px-2 py-0.5 text-sm font-normal text-warn">
              {tr("Sample")}
            </span>
          )}
        </p>
        <ul className="mt-1.5 space-y-1.5 text-[0.9375rem]">
          {arrivals.slice(0, MAX_LINES).map((a) => (
            <li key={a.id} className="flex items-center gap-2">
              <TokenMark contract={a.contract} className="h-5 w-5" />
              <span className="min-w-0 truncate font-medium tabular-nums">
                +{formatBalance(a.amount, a.decimals)} {a.symbol || a.name}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-soft">
                {tr("in {0}", walletName(a.wallet))}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-sm text-soft">
          {tr(
            "{0}Worth {1}",
            arrivals.length > MAX_LINES && tr("And {0} more. ", arrivals.length - MAX_LINES),
            formatUsd(total)
          )}
        </p>
      </div>
      <button
        onClick={onClose}
        aria-label={tr("Close this message")}
        className="-m-1 rounded-xl p-2 text-soft hover:bg-panel hover:text-ink"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Looks for coins while a page is open, and says so on screen, by sound and by vibration. */
export function Arrivals({ children }: { children: React.ReactNode }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [news, setNews] = useState<News[]>([]);
  const since = useRef("");
  const known = useRef(new Set<string>());
  const channel = useRef<BroadcastChannel | null>(null);

  const show = (item: News) => {
    // Only the newest few, so a busy wallet can't fill the screen.
    setNews((shown) => [...shown.filter((n) => n.key !== item.key), item].slice(-3));
    setTimeout(() => setNews((shown) => shown.filter((n) => n !== item)), SHOWN_FOR_MS);
  };

  useQuery({
    queryKey: ["/api/arrivals"],
    queryFn: async () => {
      const answer = await api<{ since: string; data: Arrival[]; mustLook: boolean }>(
        `/api/arrivals?since=${encodeURIComponent(since.current)}`
      );
      since.current ||= answer.since;
      const arrivals = answer.data.filter((a) => !known.current.has(a.id));
      if (arrivals.length > 0) {
        arrivals.forEach((a) => known.current.add(a.id));
        // Other tabs look right away too, so that the one in front can be the one that plays.
        channel.current?.postMessage("look");
        show({ key: arrivals[0].id, arrivals, isSample: false });
        void playCoinsOnce(arrivals[0].id, coinSize(arrivals));
        void queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] !== "/api/arrivals",
        });
      }
      return { mustLook: answer.mustLook };
    },
    enabled: Boolean(session),
    refetchInterval: ({ state }) =>
      hearsWallets() && !state.data?.mustLook ? lookAnyway() : look(),
    // Coins are worth hearing about while looking at another tab.
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    const events = ["pointerdown", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, unlockSound));
    return () => events.forEach((name) => window.removeEventListener(name, unlockSound));
  }, []);

  // Whoever comes back to a page that was left open sees what is new right away.
  useEffect(
    () => watchUse(() => void queryClient.refetchQueries({ type: "active", stale: true })),
    [queryClient]
  );

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const opened = new BroadcastChannel("nexus:arrivals");
    opened.onmessage = () =>
      void queryClient.invalidateQueries({ queryKey: ["/api/arrivals"], exact: true });
    channel.current = opened;
    return () => opened.close();
  }, [queryClient]);

  const showSample = (size: CoinSize) => {
    unlockSound();
    show({ key: "sample", arrivals: [SAMPLES[size]], isSample: true });
    // Right after a press the sound can need a moment to be let through.
    setTimeout(() => playCoins(size), 60);
  };

  return (
    <SampleContext.Provider value={showSample}>
      {children}
      <div
        role="status"
        aria-label={tr("Coins that arrived")}
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-3 sm:left-auto sm:right-6 sm:items-end lg:bottom-6"
      >
        {news.map((item) => (
          <Toast
            key={item.key}
            news={item}
            onClose={() => setNews((shown) => shown.filter((n) => n !== item))}
          />
        ))}
      </div>
    </SampleContext.Provider>
  );
}
