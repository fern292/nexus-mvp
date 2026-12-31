import { beforeEach, expect, it, vi } from "vitest";
import { makeBackup, readBackup, restoreBackup } from "@/lib/backup";
import { noteProblem } from "@/lib/note-text";
import { MAX_NOTES, sendNoteReminders } from "@/lib/notes";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, LINK, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readCoin } from "@/app/api/market/coins/[id]/route";
import { GET as list, PUT as write } from "@/app/api/notes/route";

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false, address: WALLET };
});

const put = (text: unknown, status = 200, contract = LINK, rest = {}) =>
  answer(write(request("/", { contract, text, ...rest })), status);
const readAll = async () =>
  (await answer(readCoin(request("/"), { params: Promise.resolve({ id: LINK }) }))).data;
const read = async () => (await readAll()).note;
const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const PHRASE = "legal winner thank year wave sausage worth useful legal winner thank yellow";

it("keeps one note for each coin, for its writer only", async () => {
  expect(await read()).toBeNull();
  await put("  Bought for the long run.\r\n\r\nSell above $30.\u202e ");
  expect(await read()).toBe("Bought for the long run.\n\nSell above $30.");
  await put("Changed my mind");
  expect(await prisma.note.count()).toBe(1);

  const other = await createUser("0x4444444444444444444444444444444444444444");
  session.user = { id: other.id, isDemo: false, address: WALLET };
  expect(await read()).toBeNull();
  await put("");
  session.user = { id: user.id, isDemo: false, address: WALLET };
  expect(await read()).toBe("Changed my mind");
  await put("   ");
  expect(await read()).toBeNull();
  expect(await prisma.note.count()).toBe(0);
});

it("refuses secrets, email addresses and what is too long", async () => {
  const numbered = PHRASE.split(" ")
    .map((word, i) => `${i + 1}. ${word}`)
    .join("\n");
  for (const text of [
    PHRASE,
    `My words: ${PHRASE.toUpperCase()}, keep safe`,
    numbered,
    `key 0x${"ab".repeat(32)}`,
  ]) {
    expect((await put(text, 400)).error).toMatch(/private key or a recovery phrase/);
  }
  expect((await put("Ask someone@example.com", 400)).error).toMatch(/email/);
  await put("a".repeat(1001), 400);
  await put(5, 400);
  await put("Nice", 404, "0x9999999999999999999999999999999999999999");
  expect(await prisma.note.count()).toBe(0);
  // Ordinary sentences and public addresses are fine.
  expect(
    noteProblem(
      "I will buy more when the price goes under ten and sell half of it when it gets above twenty again."
    )
  ).toBeNull();
  expect(noteProblem(`Its contract is ${LINK}, staked @ 4%`)).toBeNull();
});

it("has a limit", async () => {
  await prisma.note.createMany({
    data: Array.from({ length: MAX_NOTES }, (_, i) => ({
      userId: user.id,
      contract: `0x${String(i).padStart(40, "0")}`,
      text: "a",
    })),
  });
  await put("One more", 400);
});

it("reminds of a note once, without saying what is in it", async () => {
  const remindAt = inDays(30).toISOString();
  await put("Sell in March", 200, LINK, { remindAt });
  expect((await readAll()).remindAt).toBe(remindAt);
  // Changing only the words keeps the day.
  await put("Sell half in March");
  expect((await readAll()).remindAt).toBe(remindAt);

  expect(await sendNoteReminders(inDays(29))).toBe(0);
  const both = await Promise.all([sendNoteReminders(inDays(31)), sendNoteReminders(inDays(31))]);
  expect(both.sort()).toEqual([0, 1]);
  const [notice, ...others] = await prisma.notification.findMany();
  expect(others).toEqual([]);
  expect(notice).toMatchObject({ userId: user.id, title: "Your note about Chainlink" });
  expect(notice.message).not.toContain("half");
  expect(await readAll()).toMatchObject({ note: "Sell half in March", remindAt: null });
  expect(await sendNoteReminders(inDays(60))).toBe(0);
});

it("forgets a reminder with its note, or when the day is taken away", async () => {
  await put("Sell", 200, LINK, { remindAt: inDays(5).toISOString() });
  await put("Sell", 200, LINK, { remindAt: null });
  expect(await sendNoteReminders(inDays(6))).toBe(0);
  await put("Sell", 200, LINK, { remindAt: inDays(5).toISOString() });
  await put("");
  expect(await sendNoteReminders(inDays(6))).toBe(0);
  for (const bad of [inDays(-1).toISOString(), inDays(3000).toISOString(), "soon", 5]) {
    expect((await put("Sell", 400, LINK, { remindAt: bad })).error).toMatch(/from tomorrow on/);
  }
});

it("backs up a day to come, and lets one that passed go", async () => {
  const remindAt = inDays(30).toISOString();
  await put("Sell", 200, LINK, { remindAt });
  const file = JSON.parse(JSON.stringify(await makeBackup(session.user!)));
  await put("");
  await restoreBackup(session.user!, readBackup(file, session.user!));
  expect((await readAll()).remindAt).toBe(remindAt);
  const old = { ...file, notes: [{ ...file.notes[0], remindAt: inDays(-3).toISOString() }] };
  expect(readBackup(old, session.user!).notes[0].remindAt).toBeNull();
});

it("is in the backup, and goes with the account", async () => {
  await put("Sell above $30");
  const file = JSON.parse(JSON.stringify(await makeBackup(session.user!)));
  expect(file.notes).toEqual([
    { contract: LINK, text: "Sell above $30", sellWhen: null, remindAt: null },
  ]);
  await put("Something else");
  await restoreBackup(session.user!, readBackup(file, session.user!));
  expect(await read()).toBe("Sell above $30");
  // Files from before there were notes, and one that someone put a secret in.
  expect(readBackup({ ...file, notes: undefined }, session.user!).notes).toEqual([]);
  const bad = { ...file, notes: [{ contract: LINK, text: PHRASE }] };
  expect(() => readBackup(bad, session.user!)).toThrow(/recovery phrase/);

  await prisma.user.delete({ where: { id: user.id } });
  expect(await prisma.note.count()).toBe(0);
});

it("lists every note of one person, by the name of the coin", async () => {
  await put("Second");
  await put("First", 200, "native");
  const other = await createUser("0x5555555555555555555555555555555555555555");
  await prisma.note.create({ data: { userId: other.id, contract: LINK, text: "Not yours" } });
  const { data } = await answer(list());
  expect(data).toEqual([
    {
      contract: LINK,
      name: expect.stringMatching(/link/i),
      text: "Second",
      sellWhen: null,
      remindAt: null,
    },
    { contract: "native", name: "Ethereum", text: "First", sellWhen: null, remindAt: null },
  ]);
});

it("keeps what would make someone sell, with or without why they bought it", async () => {
  await put("I like it", 200, LINK, { sellWhen: " At $30 " });
  expect(await readAll()).toMatchObject({ note: "I like it", sellWhen: "At $30" });
  // Left out it stays, and empty it goes.
  await put("Still do");
  expect(await readAll()).toMatchObject({ note: "Still do", sellWhen: "At $30" });
  await put("", 200, LINK, { sellWhen: "At $40" });
  expect(await readAll()).toMatchObject({ note: "", sellWhen: "At $40" });
  const file = JSON.parse(JSON.stringify(await makeBackup(session.user!)));
  await put("Mine", 200, LINK, { sellWhen: "" });
  expect((await readAll()).sellWhen).toBeNull();
  await restoreBackup(session.user!, readBackup(file, session.user!));
  expect(await readAll()).toMatchObject({ note: "", sellWhen: "At $40" });
  await put("x", 400, LINK, { sellWhen: PHRASE });
  await put("", 200, LINK, { sellWhen: "" });
  expect(await prisma.note.count()).toBe(0);
});
