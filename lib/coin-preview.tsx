import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { appUrl } from "@/lib/config";
import { formatPercent, formatUsd } from "@/lib/format";
import type { Tr } from "@/lib/language";
import { logError } from "@/lib/log";
import { readLogo } from "@/lib/logos";
import type { MarketCoin } from "@/lib/market-data";
import { priceKey } from "@/lib/market";
import { getHistory } from "@/lib/prices";
import { looks } from "@/lib/theme";

/** What sites that show a preview of a link ask for. */
export const PREVIEW_SIZE = { width: 1200, height: 630 };
const CHART_HEIGHT = 220;
const EDGE = 64;
/** What it can draw. A logo in another format is left out. */
const DRAWABLE = ["image/png", "image/jpeg", "image/gif"];

// The same letters as on the site, in a format this can read. "ext" has those such as ő and ł.
const FONTS = [
  ["Plex", 500, "plex-sans-500.woff"],
  ["Plex", 600, "plex-sans-600.woff"],
  ["Plex ext", 500, "plex-sans-ext-500.woff"],
  ["Plex ext", 600, "plex-sans-ext-600.woff"],
] as const;
let fonts: Promise<Array<{ name: string; weight: 500 | 600; data: Buffer }>> | undefined;
const readFonts = () =>
  (fonts ??= Promise.all(
    FONTS.map(async ([name, weight, file]) => ({
      name,
      weight,
      data: await readFile(join(process.cwd(), "app/fonts", file)),
    }))
  ));

/** The line of a chart and the area under it, as wide as the picture. */
export function chartShape(prices: number[]): { line: string; area: string } | null {
  if (prices.length < 2) return null;
  const low = Math.min(...prices);
  const range = Math.max(...prices) - low;
  const { width } = PREVIEW_SIZE;
  const line = prices
    .map((price, i) => {
      const x = (i / (prices.length - 1)) * width;
      // One that never moved runs through the middle. Room above and below for the line itself.
      const up = range === 0 ? 0.5 : (price - low) / range;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${(CHART_HEIGHT - 24 - up * (CHART_HEIGHT - 32)).toFixed(1)}`;
    })
    .join("");
  return { line, area: `${line}L${width} ${CHART_HEIGHT}L0 ${CHART_HEIGHT}Z` };
}

async function readCoinLogo(image: string | null | undefined) {
  const logo = image ? await readLogo(image).catch(() => null) : null;
  if (!logo || !DRAWABLE.includes(logo.type)) return null;
  return `data:${logo.type};base64,${Buffer.from(logo.bytes).toString("base64")}`;
}

/** What a link to a coin's page looks like when it is shared: its price and its last week. */
export async function drawCoinPreview(coin: MarketCoin, tr: Tr): Promise<ImageResponse> {
  const [week, logo, fonts] = await Promise.all([
    getHistory(priceKey(coin), "1W").catch((err) => {
      logError("[preview] History failed:", err);
      return [];
    }),
    readCoinLogo(coin.image),
    readFonts(),
  ]);
  // So that the line ends at the price above it, as on the page.
  const prices = [
    ...week.map((p) => p.usd),
    ...(coin.price !== null && week.length > 0 ? [coin.price] : []),
  ];
  const chart = chartShape(prices);
  const change = chart ? (prices[prices.length - 1] / prices[0] - 1) * 100 : null;
  const { grounds, inks } = looks.dark;
  const color = (change ?? 0) < 0 ? inks.loss : inks.gain;
  const name = coin.name.length > 30 ? `${coin.name.slice(0, 29).trimEnd()}…` : coin.name;
  // It may be looked at long after it was made.
  const day = new Date().toLocaleDateString(tr.locale, { dateStyle: "long", timeZone: "UTC" });

  const response = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: grounds.ground,
        color: inks.ink,
        fontFamily: "Plex, Plex ext",
        fontWeight: 500,
      }}
    >
      <div
        style={{ display: "flex", flexDirection: "column", padding: `${EDGE - 12}px ${EDGE}px 0` }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                width={84}
                height={84}
                style={{ borderRadius: 42, marginRight: 24 }}
              />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{ fontSize: name.length > 16 ? 40 : 52, fontWeight: 600, lineHeight: 1.1 }}
              >
                {name}
              </div>
              <div style={{ fontSize: 30, color: inks.mute }}>{coin.symbol}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 600 }}>
            <svg width={52} height={52} viewBox="2 4 44 44" style={{ marginRight: 12 }}>
              <path
                d="M6.5 39.5 15 31l6 4.5c5-4 7.5-8 6-12.5C25.6 19 25.5 15.5 28.5 13.5"
                fill="none"
                stroke={inks.ink}
                strokeWidth={4.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={29.3} cy={12.8} r={4.3} fill={inks.ink} />
              <path d="M31 8.9 44.5 14.3 31.5 16.5Z" fill={inks.accent} />
              <path
                d="M26.5 10C23 8 19.5 7.9 16 9.4"
                fill="none"
                stroke={inks.accent}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <circle cx={6.5} cy={39.5} r={3.4} fill={inks.accent} />
            </svg>
            Folioheron
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 40 }}>
          <div style={{ fontSize: 92, fontWeight: 600, lineHeight: 1, letterSpacing: -2 }}>
            {coin.price === null ? tr("No price") : formatUsd(coin.price)}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 20, fontSize: 34 }}>
          {change !== null && (
            <div style={{ display: "flex", color, fontWeight: 600, marginRight: 14 }}>
              {formatPercent(change)}
            </div>
          )}
          {change !== null && (
            <div style={{ display: "flex", color: inks.soft, marginRight: 14 }}>
              {tr("in a week")} ·
            </div>
          )}
          <div style={{ display: "flex", color: inks.mute }}>{day}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {chart && (
          <svg
            width={PREVIEW_SIZE.width}
            height={CHART_HEIGHT}
            viewBox={`0 0 ${PREVIEW_SIZE.width} ${CHART_HEIGHT}`}
          >
            <path d={chart.area} fill={color} fillOpacity={0.14} />
            <path
              d={chart.line}
              fill="none"
              stroke={color}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </svg>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            padding: `10px ${EDGE}px 14px`,
            fontSize: 24,
            color: inks.mute,
            background: grounds.panel,
          }}
        >
          {new URL(appUrl()).host}
        </div>
      </div>
    </div>,
    { ...PREVIEW_SIZE, fonts }
  );
  return response;
}
