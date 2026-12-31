/** Days that matter to people with crypto, in one place. */
export const CALENDAR = "/market/calendar";

export const KINDS = {
  tax: "Taxes",
  rates: "Interest rates",
  prices: "Inflation",
  bitcoin: "Bitcoin",
} as const;
export type Kind = keyof typeof KINDS;

export interface CalendarDay {
  day: string;
  kind: Kind;
  title: string;
  about: string;
  /** The page of Folioheron that says more. */
  href?: string;
}

const tax = (day: string, title: string, about: string, guide?: string): CalendarDay => ({
  day,
  kind: "tax",
  title,
  about,
  ...(guide && { href: `/guides/crypto-taxes-in-${guide}` }),
});

const SOLD = "For what you sold in 2026.";

/** From each country's tax office. Days that aren't announced yet are left out. */
const TAX_DAYS = [
  tax(
    "2027-01-31",
    "United Kingdom: last day for your online tax return",
    "For the tax year that ended on April 5, 2026.",
    "the-united-kingdom"
  ),
  tax(
    "2027-03-31",
    "Spain: last day for form 721",
    "For coins at foreign exchanges that were worth more than €50,000 at the end of 2026.",
    "spain"
  ),
  tax(
    "2027-04-05",
    "United Kingdom: the tax year ends",
    "What you sell after this day counts for the next one.",
    "the-united-kingdom"
  ),
  tax(
    "2027-04-15",
    "United States: last day for your tax return",
    "For what you sold in 2026. You can ask for more time to send it, but not to pay.",
    "the-united-states"
  ),
  tax("2027-04-30", "Canada: last day for your tax return", SOLD, "canada"),
  tax("2027-06-30", "Spain: last day for your tax return", SOLD, "spain"),
  tax("2027-06-30", "Portugal: last day for your tax return", SOLD, "portugal"),
  tax(
    "2027-06-30",
    "Australia: the tax year ends",
    "What you sell after this day counts for the next one.",
    "australia"
  ),
  tax(
    "2027-08-02",
    "Germany: last day for your tax return",
    "For what you sold in 2026. July 31 is a Saturday, so you have until Monday.",
    "germany"
  ),
  tax(
    "2027-11-01",
    "Australia: last day for your tax return",
    "For the tax year that ended on June 30. October 31 is a Sunday, so you have until Monday.",
    "australia"
  ),
  tax(
    "2027-12-31",
    "The tax year ends in most countries",
    "The last day for sales that should still count for 2027, as in the United States, Canada, Germany, Spain, France, Portugal and Brazil."
  ),
];

/** The days the Federal Reserve says what it decided. It decides nothing at its October meeting. */
const RATE_DAYS = [
  "2027-01-27",
  "2027-03-17",
  "2027-04-28",
  "2027-06-09",
  "2027-07-28",
  "2027-09-15",
  "2027-11-17",
].map((day): CalendarDay => ({
  day,
  kind: "rates",
  title: "The Fed decides on American interest rates",
  about: "At 2 PM in New York. Crypto often moves more than usual in the hours around it.",
}));

/** The days the Bureau of Labor Statistics says what prices did in the month before. */
const PRICE_DAYS = [
  "2027-01-13",
  "2027-02-11",
  "2027-03-10",
  "2027-04-13",
  "2027-05-12",
  "2027-06-10",
  "2027-07-14",
  "2027-08-11",
  "2027-09-14",
  "2027-10-14",
  "2027-11-10",
  "2027-12-10",
].map((day): CalendarDay => ({
  day,
  kind: "prices",
  title: "New American inflation numbers",
  about: "At 8:30 AM in New York. They change what people expect of interest rates.",
}));

export const KNOWN_DAYS = [...TAX_DAYS, ...RATE_DAYS, ...PRICE_DAYS].sort((a, b) =>
  a.day < b.day ? -1 : a.day > b.day ? 1 : 0
);

/** Everything from today on, with the halving on the day it should be. */
export function comingDays(today: string, halvingAt: number | null): CalendarDay[] {
  const coming = KNOWN_DAYS.filter(({ day }) => day >= today);
  if (halvingAt === null) return coming;
  return [
    ...coming,
    {
      day: new Date(halvingAt).toISOString().slice(0, 10),
      kind: "bitcoin" as const,
      title: "The next Bitcoin halving, more or less",
      about:
        "From then on, half as many new bitcoins are made. The day moves as blocks come faster or slower.",
      href: "/market/halving",
    },
  ].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

/** A line of a calendar file may have 75 bytes. The rest goes on the next one, after a space. */
function fold(line: string): string {
  const parts = [""];
  let bytes = 0;
  for (const letter of line) {
    const size = new TextEncoder().encode(letter).length;
    if (bytes + size > 74) {
      parts.push("");
      bytes = 0;
    }
    parts[parts.length - 1] += letter;
    bytes += size;
  }
  return parts.join("\r\n ");
}

/** A file that phones and computers can add to their own calendar. The texts are as they're shown. */
export function calendarFile(days: Array<CalendarDay & { id: string }>, now = new Date()): string {
  const compact = (day: string) => day.replaceAll("-", "");
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Folioheron//Crypto calendar//EN",
    ...days.flatMap(({ id, day, title, about }) => [
      "BEGIN:VEVENT",
      `UID:${id}@folioheron.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(day)}`,
      `SUMMARY:${escapeText(title)}`,
      `DESCRIPTION:${escapeText(about)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** The same for the same day in every language, so that adding it again doesn't double it. */
export const idOf = ({ day, kind, href }: CalendarDay) =>
  kind === "bitcoin" ? "halving" : [day, kind, href?.split("-in-")[1]].filter(Boolean).join("-");
