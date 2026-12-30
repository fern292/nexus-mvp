import { describe, expect, it } from "vitest";
import { sharePlaces } from "@/lib/share-link";

const url = "https://folioheron.com/market/bitcoin?a=1&b=2";
const title = "Bitcoin & co: 100% + more";

describe("where a page can be shared", () => {
  it("keeps the link and the title whole", () => {
    const found = Object.fromEntries(sharePlaces(url, title).map((p) => [p.name, p.href]));
    const fields = (name: string) => Object.fromEntries(new URL(found[name]).searchParams);
    expect(fields("WhatsApp")).toEqual({ text: `${title} ${url}&via=whatsapp` });
    expect(fields("X")).toEqual({ text: title, url: `${url}&via=x` });
    expect(fields("Facebook")).toEqual({ u: `${url}&via=facebook` });
    expect(fields("Telegram")).toEqual({ url: `${url}&via=telegram`, text: title });
    expect(fields("Email")).toEqual({ subject: title, body: `${url}&via=email` });
  });

  it("writes no space as a plus, which a mail would show", () => {
    for (const { href } of sharePlaces(url, "two words")) expect(href).not.toContain("two+words");
  });
});
