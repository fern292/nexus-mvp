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
  ".one,p{display:flex;flex-direction:column;justify-content:space-between;height:100%;margin:0;padding:14px 16px;border:1px solid var(--edge);border-radius:16px;background:var(--panel);color:var(--ink);font:500 15px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none;overflow:hidden}" +
  "a:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}" +
  ".many{height:100%;display:flex;flex-direction:column;padding:6px 16px 10px;border:1px solid var(--edge);border-radius:16px;background:var(--panel);color:var(--ink);font:500 15px/1.3 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden}" +
  ".many a{text-decoration:none}.many .row{color:inherit}.row{display:flex;align-items:center;gap:10px;height:48px;flex:none;border-bottom:1px solid var(--edge)}.row .name{flex:1;min-width:0}.end{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}.end .move{display:block;font-size:13px;font-weight:500}.many .foot{flex:1}" +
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

/** A coin with its price, or a few, as a page of its own that leads to them on Folioheron. */
export function drawPriceBox(
  coins: MarketCoin[],
  { look }: Pick<PriceBox, "look">,
  tr: Tr,
  fetchedAt: number
): string {
  // The hour as well, as the page around it may have been open for long.
  const at = new Date(fetchedAt).toLocaleString(tr.locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
  const text = escapeHtml;
  const via = `?${new URLSearchParams({ [VIA]: viaOf(PRICE_BOX_SOURCE) })}`;
  const linkTo = (path: string, className: string) =>
    `<a class="${className}" href="${text(path + via)}" target="_blank" rel="noopener">`;
  const priceOf = ({ price }: MarketCoin) =>
    text(price === null ? tr("No price") : tr.price(price));
  const logo = ({ contract, id }: MarketCoin) =>
    `<img src="${text(logoPath(contract, id))}" alt="">`;
  const name = (coin: MarketCoin) =>
    `<span class="name">${text(coin.name)} <span class="mute">${text(coin.symbol)}</span></span>`;
  const pathOf = ({ id }: MarketCoin) => `/market/${encodeURIComponent(id)}`;
  const move = ({ change24h: change }: MarketCoin) => {
    if (change === null) return "";
    const way = Math.abs(change) < 0.005 ? "" : change > 0 ? "up" : "down";
    const arrow = { up: "▲ ", down: "▼ ", "": "" }[way];
    return ` <span class="move"><span class="${way}">${arrow}${text(formatPercent(change))}</span> ${text(tr("in a day"))}</span>`;
  };
  const when = `<span>${text(at)} UTC</span>`;
  const [first] = coins;
  if (coins.length === 1) {
    return page(
      tr,
      look,
      `${first.name}: ${tr.price(first.price)}`,
      linkTo(pathOf(first), "one") +
        `<span class="top">${logo(first)}${name(first)}</span>` +
        `<span class="price">${priceOf(first)}${move(first)}</span>` +
        `<span class="foot"><span class="brand">Folioheron</span>${when}</span></a>`
    );
  }
  const rows = coins.map(
    (coin) =>
      linkTo(pathOf(coin), "row") +
      `${logo(coin)}${name(coin)}<span class="end">${priceOf(coin)}${move(coin)}</span></a>`
  );
  return page(
    tr,
    look,
    coins.map((c) => c.name).join(", "),
    `<div class="many">${rows.join("")}<div class="foot">${linkTo("/market", "brand")}Folioheron</a>${when}</div></div>`
  );
}

/** For a coin that isn't on the list, or when nothing can be read. */
export const drawEmptyBox = (look: LookChoice, tr: Tr, message: string) =>
  page(tr, look, "Folioheron", `<p>${escapeHtml(message)}</p>`);
