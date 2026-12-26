import { afterEach, expect, it, vi } from "vitest";
import { contentSecurityPolicy } from "@/lib/content-security-policy";

afterEach(() => vi.unstubAllEnvs());

it("only lets WalletConnect in where it is switched on", () => {
  vi.stubEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "");
  expect(contentSecurityPolicy("abc")).not.toContain("walletconnect");
  vi.stubEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "id");
  expect(contentSecurityPolicy("abc")).toContain("wss://relay.walletconnect.org");
});

it("never allows inline scripts or eval outside development", () => {
  const scripts = contentSecurityPolicy("abc").match(/script-src [^;]+/)![0];
  expect(scripts).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
});
