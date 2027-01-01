"use client";

import { useTr } from "@/components/Language";
import { useId, useState } from "react";
import { tokenTints } from "@/lib/theme";
import { logoPath } from "@/lib/tokens";

// Drawn for Folioheron on a 24-pixel grid with one stroke width.
const PATHS = {
  home: "M4 11 12 4.5 20 11v8.5h-5.5V14h-5v5.5H4Z",
  tools: "M4.5 4.5h6v6h-6ZM13.5 4.5h6v6h-6ZM4.5 13.5h6v6h-6ZM13.5 13.5h6v6h-6Z",
  stack: "m12 4 8.5 4.5L12 13 3.5 8.5ZM3.5 12.5 12 17l8.5-4.5M3.5 16.2 12 20.7l8.5-4.5",
  market: "M4.5 19.5h15M7 16v-4m5 4V5m5 11V8.5",
  star: "m12 4 2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.7Z",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15ZM10 20.5h4",
  wallet:
    "M4 7.5h14.5A1.5 1.5 0 0 1 20 9v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18ZM4 7.5 15.5 4v3.5M20 11.5h-4.5a2 2 0 0 0 0 4H20",
  plus: "M12 5v14M5 12h14",
  sync: "M19.5 8.5A8 8 0 0 0 5 8m-.5-3.5v4h4M4.5 15.5A8 8 0 0 0 19 16m.5 3.5v-4h-4",
  hand: "m5 19 .8-3.8 10-10 3 3-10 10ZM13.8 7.2l3 3",
  down: "m7 10 5 5 5-5",
  check: "m5 12.5 4.5 4.5L19 7",
  close: "m6 6 12 12M18 6 6 18",
  search: "M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM15 15l5 5",
  arrive: "M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14",
  leave: "M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14",
  exit: "M14 4.5H5.5v15H14M10.5 12H20m-3.5-3.5L20 12l-3.5 3.5",
  clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2",
  settings:
    "M4 8h9m5 0h2M4 16h2m5 0h9M15.5 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8.5 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  help: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM9.5 9.7a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.8m0 2.7v.2",
  lock: "M6 10.5h12v9H6ZM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  phone: "M8 3.5h8v17H8ZM11 17.5h2",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  eyeOff:
    "M4 4l16 16M9.9 5.8A9 9 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a17 17 0 0 1-3 3.7M6.3 7.4A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  talk: "M4 5h16v11h-8.5L7 19.5V16H4ZM8 9h8M8 12h5",
  share:
    "M17 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM6.5 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM17 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8.7 10.8l6.1-3.5M8.7 13.2l6.1 3.5",
  warning: "M12 4.5 21 19.5H3ZM12 10v4.5m0 2.3v.2",
} as const;

export type IconName = keyof typeof PATHS;

/** Decoration only: whatever it stands for is also said in words next to it, or in a label. */
export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`}>
      <path
        d={PATHS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Folioheron's own mark: a price line that rises into a heron. */
export function Mark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="2 4 44 44" aria-hidden className={`shrink-0 ${className}`}>
      <path
        d="M6.5 39.5 15 31l6 4.5c5-4 7.5-8 6-12.5C25.6 19 25.5 15.5 28.5 13.5"
        className="fill-none stroke-ink"
        strokeWidth={4.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={29.3} cy={12.8} r={4.3} className="fill-ink" />
      <path d="M31 8.9 44.5 14.3 31.5 16.5Z" className="fill-accent" />
      <path
        d="M26.5 10C23 8 19.5 7.9 16 9.4"
        className="fill-none stroke-accent"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <circle cx={6.5} cy={39.5} r={3.4} className="fill-accent" />
    </svg>
  );
}

// Plain shapes for tokens without a logo. None of them looks like a project's own.
const SHAPES = [
  "M7 14.5a9 9 0 0 1 18 0ZM7 17.5h18V25H7Z",
  "M8 8h16v16H8Z",
  "M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6Z",
  "M7 25V7l18 18Z",
  "M8 8h16v6.5H8ZM8 17.5h16V24H8Z",
  "M7 7h9a9 9 0 0 1 0 18H7Z",
  "m16 6 10 10-10 10L6 16Z",
  "M7 7h18a9 9 0 0 1-9 18 9 9 0 0 1-9-9Z",
  "M7 7h9v9H7ZM16 16h9v9h-9Z",
];
/** The most common tokens get marks that differ from each other. The rest share by address. */
const FIXED = [
  "native",
  "coingecko:bitcoin",
  "0x514910771af9ca656af840dff83e8264ecf986ca",
  "coingecko:solana",
  "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
  "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c",
  "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
  "0x3845badade8e6dff049820680d1f14bd3903a5d0",
];

/** A token's own logo, or a shape in its place when it has none. */
export function TokenMark({
  contract,
  coinId,
  className = "h-9 w-9",
}: {
  contract: string;
  /** For a coin of the market page, which has a logo for all of them. */
  coinId?: string | null;
  className?: string;
}) {
  const [missing, setMissing] = useState<string | null>(null);
  if (missing === contract) return <TokenShape contract={contract} className={className} />;
  return (
    // Already small, and next/image would refuse the ones that need a session.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoPath(contract, coinId)}
      alt=""
      loading={coinId ? "lazy" : undefined}
      onError={() => setMissing(contract)}
      // Some logos are dark lines on nothing, made to stand on white.
      className={`shrink-0 rounded-full bg-white object-contain ${className}`}
    />
  );
}

/** The same token always gets the same shape and color, on every page. */
function TokenShape({ contract, className }: { contract: string; className: string }) {
  let shape = FIXED.indexOf(contract);
  let tint = shape;
  if (shape < 0) {
    const hash = [...contract].reduce((h, char) => (h * 31 + char.charCodeAt(0)) >>> 0, 7);
    shape = hash % SHAPES.length;
    tint = Math.floor(hash / SHAPES.length) % tokenTints.length;
  }
  const [ground, figure] = tokenTints[tint];
  return (
    <svg viewBox="0 0 52 52" aria-hidden className={`shrink-0 ${className}`}>
      <rect width={52} height={52} rx={14} fill={ground} />
      <path d={SHAPES[shape]} fill={figure} transform="translate(10 10)" />
    </svg>
  );
}

/** A small line of prices. Not drawn at all without real ones. */
export function Trend({ prices, className }: { prices: number[]; className?: string }) {
  const tr = useTr();
  const low = Math.min(...prices);
  const range = Math.max(...prices) - low;
  const isFlat = range / low < 0.005;
  const points = prices.map((price, i) => {
    const x = (i / (prices.length - 1)) * 84;
    const y = isFlat ? 13 : 23 - ((price - low) / range) * 20;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const change = (prices[prices.length - 1] / prices[0] - 1) * 100;
  const id = useId();
  return (
    <svg viewBox="0 0 84 26" role="img" aria-labelledby={id} className={className}>
      <title id={id}>
        {isFlat
          ? tr("About the same as 7 days ago")
          : tr(
              "{0} {1}% in 7 days",
              change >= 0 ? tr("Up") : tr("Down"),
              Math.abs(change).toFixed(1)
            )}
      </title>
      <polyline
        points={points.join(" ")}
        fill="none"
        strokeWidth={1.8}
        strokeLinejoin="round"
        className={isFlat ? "stroke-mute" : change >= 0 ? "stroke-gain" : "stroke-loss"}
      />
    </svg>
  );
}
