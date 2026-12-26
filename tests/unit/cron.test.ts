import { afterEach, expect, it, vi } from "vitest";
import { isCronRequest } from "@/lib/cron";

afterEach(() => vi.unstubAllEnvs());

it("only lets the scheduler in with the exact secret", () => {
  vi.stubEnv("CRON_SECRET", "s3cret");
  expect(isCronRequest("Bearer s3cret")).toBe(true);
  expect(isCronRequest("Bearer s3cres")).toBe(false);
  expect(isCronRequest("Bearer s3cret ")).toBe(false);
  expect(isCronRequest(null)).toBe(false);
});

it("lets nobody in while no secret is set", () => {
  vi.stubEnv("CRON_SECRET", "");
  expect(isCronRequest("Bearer ")).toBe(false);
});
