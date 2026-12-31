import { expect, it } from "vitest";
import { calendarFile, comingDays, idOf, KINDS, KNOWN_DAYS } from "@/lib/calendar";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { pt } from "@/lib/pt";
import { TAX_GUIDES } from "@/lib/guides/tax-guides";

const HALVING = Date.parse("2028-04-10T12:00:00Z");

it("shows what is still to come, in order", () => {
  const days = comingDays("2027-06-10", HALVING);
  expect(days[0]).toMatchObject({ day: "2027-06-10", kind: "prices" });
  expect(days.at(-1)).toMatchObject({ day: "2028-04-10", kind: "bitcoin" });
  expect(days.map((d) => d.day)).toEqual(days.map((d) => d.day).sort());
  expect(comingDays("2028-01-01", null)).toEqual([]);
});

it("has real working days, each once, with guides that are there", () => {
  for (const { day, kind, href } of KNOWN_DAYS) {
    expect(new Date(day).toISOString().slice(0, 10)).toBe(day);
    if (kind !== "tax") expect([0, 6]).not.toContain(new Date(day).getUTCDay());
    if (href) expect(TAX_GUIDES).toContain(href.replace("/guides/", ""));
  }
  expect(new Set(KNOWN_DAYS.map(idOf)).size).toBe(KNOWN_DAYS.length);
});

it("makes a file that calendars can read", () => {
  const about = "Commas, semicolons; and a long line with é and € in it. ".repeat(4);
  const text = calendarFile(
    [{ id: "a", day: "2027-04-15", kind: "tax", title: "Tax, at last", about }],
    new Date("2026-12-31T10:20:30.456Z")
  );
  expect(text).toContain("DTSTART;VALUE=DATE:20270415\r\n");
  expect(text).toContain("DTSTAMP:20261231T102030Z\r\n");
  expect(text).toContain("SUMMARY:Tax\\, at last\r\n");
  for (const line of text.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  expect(text.replaceAll("\r\n ", "")).toContain("Commas\\, semicolons\\; and a long line");
});

it.each(Object.entries({ es, pt, fr }))("says every day in %s", (_, words) => {
  const texts = comingDays("2026-12-31", HALVING).flatMap((d) => [d.title, d.about]);
  expect([...texts, ...Object.values(KINDS)].filter((text) => !(text in words))).toEqual([]);
});
