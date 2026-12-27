import { createECDH } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { parseDevice, pushKeys } from "@/lib/push";

afterEach(() => vi.unstubAllEnvs());

const keys = {
  p256dh: createECDH("prime256v1").generateKeys().toString("base64url"),
  auth: Buffer.alloc(16, 7).toString("base64url"),
};

it("makes the same keys from the same secret, and others from another", () => {
  vi.stubEnv("NEXTAUTH_SECRET", "one");
  const first = pushKeys();
  expect(pushKeys()).toEqual(first);
  expect(Buffer.from(first.publicKey, "base64url")).toHaveLength(65);
  expect(Buffer.from(first.privateKey, "base64url")).toHaveLength(32);
  vi.stubEnv("NEXTAUTH_SECRET", "two");
  expect(pushKeys().publicKey).not.toBe(first.publicKey);
});

it("only sends to the services browsers use", () => {
  for (const endpoint of [
    "https://fcm.googleapis.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-par02p.notify.windows.com/w/?token=abc",
  ]) {
    expect(parseDevice({ endpoint, keys })).toEqual({ endpoint, ...keys });
  }
  for (const endpoint of [
    undefined,
    "nonsense",
    "http://fcm.googleapis.com/abc",
    "https://fcm.googleapis.com.example.com/abc",
    "https://evilpush.apple.com/abc",
    "https://fcm.googleapis.com:8443/abc",
    "https://localhost/abc",
    "https://169.254.169.254/abc",
    `https://fcm.googleapis.com/${"a".repeat(1000)}`,
  ]) {
    expect(() => parseDevice({ endpoint, keys })).toThrow("can't send notifications");
  }
});

it("wants whole keys", () => {
  const endpoint = "https://web.push.apple.com/abc";
  for (const wrong of [undefined, {}, { ...keys, auth: "abc" }, { ...keys, p256dh: "a+b/" }]) {
    expect(() => parseDevice({ endpoint, keys: wrong })).toThrow("keys are missing");
  }
});
