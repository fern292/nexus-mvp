import { createHash } from "node:crypto";
import { escapeHtml } from "@/lib/escape-html";
import { formatPercent } from "@/lib/format";
import type { Tr } from "@/lib/language";
import type { LookChoice } from "@/lib/look";
import type { MarketCoin } from "@/lib/market-data";
import { BOX_SCHEME, type PriceBox } from "@/lib/price-box";
import { type Look, looks } from "@/lib/theme";
import { logoPath } from "@/lib/tokens";
import { VIA, viaOf, PRICE_BOX_SOURCE } from "@/lib/visit-sources";

const colors = ({ grounds, inks, others }: Look) =>
  `:root{--panel:${grounds.panel};--ink:${inks.ink};--mute:${inks.mute};--accent:${inks.accent};--gain:${inks.gain};--loss:${inks.loss};--edge:${others.edge}}`;

const LAYOUT =
  "*{box-sizing:border-box}html,body{margin:0;height:100%;background:transparent}" +
  "a,p{display:flex;flex-direction:column;justify-content:space-between;height:100%;margin:0;padding:14px 16px;border:1px solid var(--edge);border-radius:16px;background:var(--panel);color:var(--ink);font:500 15px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none;overflow:hidden}" +
  "a:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}" +
  ".top,.foot{display:flex;align-items:center;gap:10px;min-width:0}.foot{justify-content:space-between;font-size:12px;color:var(--mute)}" +
  "img{width:28px;height:28px;border-radius:50%;background:#fff;object-fit:contain;flex:none}" +
  ".name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.mute{color:var(--mute);font-weight:400}" +
  ".price{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;font-size:26px;font-weight:600;line-height:1.15;font-variant-numeric:tabular-nums}" +
  ".move{font-size:14px;color:var(--mute)}.up{color:var(--gain)}.down{color:var(--loss)}.brand{color:var(--accent);font-weight:600}";

const schemeOf = (look: LookChoice) => `:root{color-scheme:${BOX_SCHEME[look]}}`;

const STYLES: Record<LookChoice, string> = {
  dark: schemeOf("dark") + colors(looks.dark) + LAYOUT,
  light: schemeOf("light") + colors(looks.light) + LAYOUT,
  device: `${schemeOf("device")}${colors(looks.light)}@media (prefers-color-scheme:dark){${colors(looks.dark)}}${LAYOUT}`,
};

/**
 * What the box may do: show its own picture and its own style, and nothing else. It has no scripts, no
 * forms and nobody's session, so nothing can be done to someone by hiding it under a button.
 */
export function boxHeaders(look: LookChoice): Record<string, string> {
  const style = createHash("sha256").update(STYLES[look]).digest("base64");
  return {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": `default-src 'none'; style-src 'sha256-${style}'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors *`,
    // The page of the coin is what search engines should find.
    "X-Robots-Tag": "noindex",
  };
}

const page = (tr: Tr, look: LookChoice, title: string, body: string) =>
  `<!doctype html><html lang="${tr.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><style>${STYLES[look]}</style></head><body>${body}</body></html>`;

/** A coin with its price, as a page of its own that leads to the coin on Folioheron. */
export function drawPriceBox(
  coin: MarketCoin,
  { look }: Pick<PriceBox, "look">,
  tr: Tr,
  fetchedAt: number
): string {
  const price = coin.price === null ? tr("No price") : tr.price(coin.price);
  const change = coin.change24h;
  const way = change === null || Math.abs(change) < 0.005 ? "" : change > 0 ? "up" : "down";
  const arrow = { up: "▲ ", down: "▼ ", "": "" }[way];
  // The hour as well, as the page around it may have been open for long.
  const at = new Date(fetchedAt).toLocaleString(tr.locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
  const href = `/market/${encodeURIComponent(coin.id)}?${new URLSearchParams({ [VIA]: viaOf(PRICE_BOX_SOURCE) })}`;
  const text = escapeHtml;
  return page(
    tr,
    look,
    `${coin.name}: ${price}`,
    `<a href="${text(href)}" target="_blank" rel="noopener">` +
      `<span class="top"><img src="${text(logoPath(coin.contract, coin.id))}" alt=""><span class="name">${text(coin.name)} <span class="mute">${text(coin.symbol)}</span></span></span>` +
      `<span class="price">${text(price)}${
        change === null
          ? ""
          : ` <span class="move"><span class="${way}">${arrow}${text(formatPercent(change))}</span> ${text(tr("in a day"))}</span>`
      }</span>` +
      `<span class="foot"><span class="brand">Folioheron</span><span>${text(at)} UTC</span></span></a>`
  );
}

/** For a coin that isn't on the list, or when nothing can be read. */
export const drawEmptyBox = (look: LookChoice, tr: Tr, message: string) =>
  page(tr, look, "Folioheron", `<p>${escapeHtml(message)}</p>`);
