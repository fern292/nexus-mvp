import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const open = (url: string) => proxy(new NextRequest(url, { headers: { host: new URL(url).host } }));

beforeEach(() => {
  vi.stubEnv("NEXTAUTH_URL", "https://new.test");
  vi.stubEnv("OLD_URL", "https://old.test/");
});
afterEach(() => vi.unstubAllEnvs());

it("leads from the old address to the same page on the new one", () => {
  const res = open("https://old.test/market?a=1");
  expect(res.status).toBe(307);
  expect(res.headers.get("location")).toBe("https://new.test/market?a=1");
});

it("leaves the new address alone, and one that never moved", () => {
  const stays = (url: string) => {
    const res = open(url);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("content-security-policy")).toContain("script-src");
  };
  stays("https://new.test/market");
  // The same in both can't go around in circles.
  vi.stubEnv("OLD_URL", "https://new.test");
  stays("https://new.test/market");
  vi.stubEnv("OLD_URL", "");
  stays("https://old.test/");
});
