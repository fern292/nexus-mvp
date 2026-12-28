import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { installWay, type Surroundings } from "@/lib/install";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15";
const MAC_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";

const way = (userAgent: string, more: Partial<Surroundings> = {}) =>
  installWay({
    userAgent,
    touchPoints: 0,
    isStandalone: false,
    hasWallet: false,
    isOffered: false,
    isDone: false,
    ...more,
  });

describe("how to install Folioheron", () => {
  it("knows the way on each kind of device", () => {
    expect(way(IPHONE)).toBe("iphone");
    expect(way(ANDROID)).toBe("android");
    expect(way(MAC_SAFARI)).toBe("mac-safari");
    expect(way(MAC_CHROME)).toBe("computer");
    // An iPad says it is a Mac.
    expect(way(MAC_SAFARI, { touchPoints: 5 })).toBe("iphone");
  });

  it("uses the browser's own offer when there is one", () => {
    expect(way(ANDROID, { isOffered: true })).toBe("button");
    expect(way(ANDROID, { isDone: true })).toBe("done");
    expect(way(ANDROID, { isStandalone: true, isOffered: true })).toBe("installed");
  });

  it("sends people out of a wallet's app, but not out of a browser with a wallet in it", () => {
    expect(way(IPHONE, { hasWallet: true })).toBe("wallet-app");
    expect(way(MAC_CHROME, { hasWallet: true })).toBe("computer");
  });

  it("has a page for no internet that needs nothing else", () => {
    const page = readFileSync("public/offline.html", "utf8");
    expect(page).not.toMatch(/<script|<link|src=|url\(/);
    expect(readFileSync("public/sw.js", "utf8")).toContain('"/offline.html"');
  });
});
