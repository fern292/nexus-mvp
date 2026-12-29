import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { findOrCreateUser } from "@/lib/auth";
import { FINDABLE, HIDDEN, lock, lockArgs, PREFIX, unlock, unlockResult } from "@/lib/lock";
import { lockStored } from "@/lib/lock-stored";
import { prisma } from "@/lib/prisma";
import { createUser, LINK, setUpTestWorld, WALLET } from "../support/setup";

setUpTestWorld();

const KEY = "only-for-tests-only-for-tests-only";
beforeEach(() => vi.stubEnv("DATA_KEY", KEY));
afterEach(() => vi.unstubAllEnvs());

const stored = (table: string) =>
  prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "${table}"`);

it("opens what it locked, only as the same field and with the same key", () => {
  for (const field of [...FINDABLE, ...HIDDEN]) {
    const made = lock(field, "héron 🪶");
    expect(made).toMatch(/^lock:1:[\w-]+$/);
    expect(unlock(field, made)).toBe("héron 🪶");
    expect(lock(field, "héron 🪶") === made).toBe((FINDABLE as readonly string[]).includes(field));
  }
  const made = lock("address", WALLET);
  expect(() => unlock("signInAddress", made)).toThrow();
  const last = made.at(-3) === "A" ? "B" : "A";
  expect(() => unlock("address", made.slice(0, -3) + last + made.slice(-2))).toThrow();
  vi.stubEnv("DATA_KEY", KEY.toUpperCase());
  expect(() => unlock("address", made)).toThrow();
  expect(unlock("address", WALLET)).toBe(WALLET);
});

it("needs a key on the live site, and a long one", () => {
  vi.stubEnv("DATA_KEY", "short");
  expect(() => lock("text", "x")).toThrow("too short");
  vi.stubEnv("DATA_KEY", "");
  expect(lock("text", "x")).toBe("x");
  expect(() => unlock("text", `${PREFIX}abc`)).toThrow("not set");
  vi.stubEnv("NODE_ENV", "production");
  expect(() => lock("text", "x")).toThrow("not set");
});

it("refuses what a locked field can't do, and leaves free-form data alone", () => {
  expect(() => lockArgs({ where: { address: { startsWith: "0x" } } })).toThrow("in part");
  expect(() => lockArgs({ where: { user: { is: { label: "x" } } } })).toThrow("searched");
  expect(() => lockArgs({ orderBy: [{ id: "asc" }, { address: "asc" }] })).toThrow("sorted");
  expect(() => lockArgs({ include: { wallets: { orderBy: { address: "asc" } } } })).toThrow();
  const condition = { title: "x", address: "y" };
  expect(lockArgs({ data: { condition } })).toEqual({ data: { condition } });
  expect(unlockResult({ condition })).toEqual({ condition });
  expect(lockArgs({ where: { label: null }, data: { label: { set: null } } })).toEqual({
    where: { label: null },
    data: { label: { set: null } },
  });
});

it("keeps nothing readable in the database about who someone is", async () => {
  const { id: userId, walletId } = await createUser();
  await prisma.wallet.update({
    where: { id: walletId },
    data: { label: "Holiday money", ensName: "heron.eth" },
  });
  await prisma.note.create({ data: { userId, contract: LINK, text: "For the boat" } });
  await prisma.notification.create({ data: { userId, title: "Hi heron.eth", message: "You" } });
  const rows = JSON.stringify([
    await stored("User"),
    await stored("Wallet"),
    await stored("Note"),
    await stored("Notification"),
  ]);
  for (const text of [WALLET, "Holiday money", "heron.eth", "For the boat"]) {
    expect(rows).not.toContain(text);
  }
  const wallet = await prisma.wallet.findFirstOrThrow({
    where: { address: { in: [WALLET] } },
    include: { user: { include: { notes: true, notifications: true } } },
  });
  expect(wallet).toMatchObject({ address: WALLET, label: "Holiday money", ensName: "heron.eth" });
  expect(wallet.user).toMatchObject({
    signInAddress: WALLET,
    notes: [{ text: "For the boat" }],
    notifications: [{ title: "Hi heron.eth", message: "You" }],
  });
});

it("locks what was there before, so that people keep their account", async () => {
  vi.stubEnv("DATA_KEY", "");
  const { id: userId, walletId } = await createUser();
  await prisma.wallet.update({ where: { id: walletId }, data: { label: "Holiday money" } });
  await prisma.notification.createMany({
    data: Array.from({ length: 1203 }, (_, i) => ({ userId, title: `No. ${i}`, message: "Same" })),
  });
  expect((await stored("User"))[0].signInAddress).toBe(WALLET);

  vi.stubEnv("DATA_KEY", KEY);
  // What is still open can be read meanwhile.
  expect((await prisma.wallet.findFirstOrThrow()).label).toBe("Holiday money");
  expect(await lockStored("first")).toBe(2);
  expect((await findOrCreateUser(WALLET)).id).toBe(userId);
  expect(await lockStored("all")).toBe(1 + 2 * 1203);
  expect(await lockStored("all")).toBe(0);
  const text = JSON.stringify([await stored("Wallet"), await stored("Notification")]);
  expect(text).not.toMatch(/Holiday|Same|No\. /);
  expect(await prisma.notification.count({ where: { userId, title: "No. 7" } })).toBe(1);
  expect((await prisma.wallet.findFirstOrThrow()).label).toBe("Holiday money");
});
