import { canBeRight, type Gap, type GapKind } from "@/lib/gaps";
import type { NamedCoin } from "@/lib/coin-names";
import type { Tr } from "@/lib/language";
import {
  addUpLots,
  addUpRewards,
  DOLLAR_NOTE,
  METHOD_CURRENCY,
  METHOD_NOTES,
  nameTaxYear,
  RATE_NOTES,
  type TaxMethod,
  type TaxReport,
} from "@/lib/tax-report";

export const README_FILE = "1-read-me-first.html";

/** Whose rules a report goes by, as the page for the accountant says it. */
const RULES: Record<TaxMethod, string> = {
  first: "First bought, first sold",
  average: "Average cost",
  uk: "UK rules",
  germany: "German rules",
  australia: "Australian rules",
  spain: "Spanish rules",
  france: "French rules",
  portugal: "Portuguese rules",
  brazil: "Brazilian rules",
};

const MISSING: Record<GapKind, string> = {
  // How much there is now is nobody else's business.
  cost: "{0}: some of what there is now has no purchase written down.",
  sold: "{0}: {1} more was sold than bought before it, so the gain can look too high.",
  missing: "{0}: the purchases and sales leave {1} more than there is.",
  free: "{0}: {1} is written down as bought for nothing.",
};

/** What is missing in the records, one sentence each. What can be right as it is stays out. */
export const nameGaps = (gaps: Gap[], tr: Tr) =>
  gaps
    .filter((gap) => !canBeRight(gap.kind))
    .map(({ kind, coin, amount }) =>
      tr(MISSING[kind], coin.name, `${tr.amount(amount)} ${coin.symbol}`)
    );

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
/** Anyone can give a coin any name, so nothing goes on the page as it is. */
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

interface Folder {
  tr: Tr;
  report: TaxReport<NamedCoin> & { currency: string; bank: string | null };
  method: TaxMethod;
  gaps: Gap[];
  /** The names of the two spreadsheets next to it. */
  taxFile: string;
  tradesFile: string;
  today: string;
}

/** The page on top in the folder: what is in it, how it was worked out and what is missing. */
export function writeReadme(folder: Folder): string {
  const { tr, report, method, gaps, taxFile, tradesFile, today } = folder;
  const { currency, lots, bank } = report;
  const money = (amount: number) => tr.dollars(amount, currency);
  const total = addUpLots(lots);
  const rewards = addUpRewards(report.rewards).reduce((sum, r) => sum + r.usd, 0);
  const unknown = lots.filter((lot) => lot.gainUsd === null).length;
  const year = nameTaxYear(report.year, method);
  const title = tr("Crypto records for the tax year {0}", year);
  const missing = nameGaps(gaps, tr);
  const currencyName =
    new Intl.DisplayNames(tr.locale, { type: "currency" }).of(currency) ?? currency;
  const rateNote =
    currency !== "USD"
      ? tr(bank ? RATE_NOTES.bank : RATE_NOTES.average, currencyName, bank)
      : METHOD_CURRENCY[method] === "USD"
        ? tr("All amounts are in US dollars.")
        : tr(DOLLAR_NOTE);

  const list = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
  const row = (name: string, value: string) =>
    `<tr><th scope="row">${escape(name)}</th><td>${escape(value)}</td></tr>`;
  const file = (name: string, about: string) =>
    `<li><strong>${escape(name)}</strong><br>${escape(about)}</li>`;
  const heading = (text: string) => `<h2>${escape(text)}</h2>`;

  return `<!doctype html>
<html lang="${tr.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${escape(title)}</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; color: #111; background: #fff; max-width: 46rem; margin: 2rem auto; padding: 0 1.25rem; }
h1 { font-size: 1.75rem; line-height: 1.25; margin-bottom: 0; }
h2 { font-size: 1.2rem; margin-top: 2rem; }
li { margin: 0.4rem 0; overflow-wrap: anywhere; }
table { border-collapse: collapse; width: 100%; }
th, td { border-bottom: 1px solid #ccc; padding: 0.5rem 0; }
th { text-align: left; font-weight: normal; }
td { text-align: right; font-weight: 600; }
</style>
</head>
<body>
<h1>${escape(title)}</h1>
<p>${escape(tr("Made with Folioheron on {0}.", tr.day(today)))}</p>
${heading(tr("In short"))}
<table>
${row(tr("How the cost counts"), tr(RULES[method]))}
${row(tr("Received for what was sold"), money(total.receivedUsd))}
${row(tr("What that had cost"), money(total.costUsd))}
${row(tr("Gain or loss"), tr.dollarGain(total.gainUsd, currency))}
${row(tr("Rewards and staking"), money(rewards))}
</table>
<p>${escape(tr("This is before any allowance, exemption or discount."))}</p>
${unknown > 0 ? `<p><strong>${escape(tr("The cost isn't known for some of what was sold, so it isn't in the gain."))}</strong></p>` : ""}
${heading(tr("What is in this folder"))}
<ul>
${file(taxFile, tr("The sales and rewards of this tax year, line by line."))}
${file(tradesFile, tr("Every purchase, sale and move of all years, in US dollars, to check the report against."))}
</ul>
<p>${escape(tr("The headings in both files are in English."))}</p>
${heading(tr("What is missing"))}
${
  missing.length > 0
    ? list(missing)
    : `<p>${escape(tr("Folioheron found nothing missing in the records it has."))}</p>`
}
<p>${escape(tr("Wallets and exchanges that were never added to Folioheron aren't in here."))}</p>
${heading(tr("How this was worked out"))}
${list([rateNote, ...METHOD_NOTES[method].map((note) => tr(note))])}
</body>
</html>
`;
}
