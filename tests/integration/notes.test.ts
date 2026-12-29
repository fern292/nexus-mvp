import { beforeEach, expect, it, vi } from "vitest";
import { makeBackup, readBackup, restoreBackup } from "@/lib/backup";
import { noteProblem } from "@/lib/note-text";
import { MAX_NOTES } from "@/lib/notes";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, LINK, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readCoin } from "@/app/api/market/coins/[id]/route";
import { PUT as write } from "@/app/api/notes/route";

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false, address: WALLET };
});

const put = (text: unknown, status = 200, contract = LINK) =>
  answer(write(request("/", { contract, text })), status);
const read = async () =>
  (await answer(readCoin(request("/"), { params: Promise.resolve({ id: LINK }) }))).data.note;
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

it("is in the backup, and goes with the account", async () => {
  await put("Sell above $30");
  const file = JSON.parse(JSON.stringify(await makeBackup(session.user!)));
  expect(file.notes).toEqual([{ contract: LINK, text: "Sell above $30" }]);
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
