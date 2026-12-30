import { describe, expect, it } from "vitest";
import { sharePlaces } from "@/lib/share-link";
import { sourceOf, SOURCES } from "@/lib/visit-sources";

describe("where a visit came from", () => {
  it.each([
    ["https://www.google.com/", "Google"],
    ["https://www.google.co.uk/", "Google"],
    ["https://google.com.mx/search", "Google"],
    ["android-app://com.google.android.googlequicksearchbox/", "Google"],
    ["https://mail.google.com/", "Gmail"],
    ["https://l.facebook.com/", "Facebook"],
    ["https://lm.facebook.com/l.php", "Facebook"],
    ["https://l.instagram.com/", "Instagram"],
    ["https://web.whatsapp.com/", "WhatsApp"],
    ["https://t.co/abc", "X"],
    ["https://out.reddit.com/", "Reddit"],
    ["https://chatgpt.com/", "ChatGPT"],
    ["https://WWW.BING.COM/", "Bing"],
    ["", "Unknown"],
    ["nonsense", "Unknown"],
  ])("knows %s", (referrer, name) => expect(sourceOf(referrer, "")).toBe(name));

  it.each([
    "https://someones-own-site.example/private/page",
    "https://notgoogle.com/",
    "https://google.com.evil.example/",
    "https://facebook.com.evil.example/",
    "https://netflix.com/",
  ])("doesn't name %s", (referrer) => expect(sourceOf(referrer, "")).toBe("Another website"));

  it("knows a link of the share button, and only by a name it has itself", () => {
    expect(sourceOf("", "?via=whatsapp")).toBe("WhatsApp");
    expect(sourceOf("https://t.co/", "?a=1&via=email")).toBe("Email");
    expect(sourceOf("", "?via=buy-now")).toBe("Unknown");
    expect(sourceOf("https://folioheron.com/", "?via=price+box")).toBe("Price box");
    for (const { name } of sharePlaces("https://folioheron.com/market/bitcoin", "Bitcoin")) {
      expect(SOURCES).toContain(name);
    }
  });
});
