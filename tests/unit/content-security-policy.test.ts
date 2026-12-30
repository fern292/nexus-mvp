import { afterEach, expect, it, vi } from "vitest";
import { contentSecurityPolicy } from "@/lib/content-security-policy";

afterEach(() => vi.unstubAllEnvs());

it("only lets WalletConnect in where it is switched on", () => {
  vi.stubEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "");
  expect(contentSecurityPolicy("abc")).not.toContain("walletconnect");
  vi.stubEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "id");
  expect(contentSecurityPolicy("abc")).toContain("wss://relay.walletconnect.org");
});

it("shows nothing inside its pages but what is its own, and is shown inside no other", () => {
  vi.stubEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "");
  expect(contentSecurityPolicy("abc")).toMatch(/frame-src 'self'(;|$)/);
  expect(contentSecurityPolicy("abc")).toContain("frame-ancestors 'none'");
});

it("only connects to the event service where there is a key", () => {
  vi.stubEnv("ABLY_API_KEY", "");
  expect(contentSecurityPolicy("abc")).not.toContain("ably");
  vi.stubEnv("ABLY_API_KEY", "app.key:secret");
  const policy = contentSecurityPolicy("abc");
  expect(policy).toMatch(/connect-src [^;]*https:\/\/main\.realtime\.ably\.net/);
  expect(policy).not.toContain("secret");
});

it("never allows inline scripts or eval outside development", () => {
  const scripts = contentSecurityPolicy("abc").match(/script-src [^;]+/)![0];
  expect(scripts).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
});
