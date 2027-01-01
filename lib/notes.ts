import { WATCHED_USER } from "@/lib/demo-week";
import { ApiError } from "@/lib/api";
import { nameCoins } from "@/lib/coin-names";
import { logError } from "@/lib/log";
import { noteProblem } from "@/lib/note-text";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/scope";

export const MAX_NOTES = 500;
const MAX_PER_RUN = 50;
const MAX_AHEAD_MS = 5 * 366 * 24 * 60 * 60 * 1000;

/** A note as it is kept. Lines stay, but characters that could disguise a text don't. */
export function parseNote(value: unknown): string {
  if (typeof value !== "string") throw new ApiError(400, "Write a note");
  const text = value
    .replace(/\r\n?/g, "\n")
    .replace(/(?!\n)[\p{Cc}\p{Bidi_Control}]/gu, "")
    .trim();
  const problem = noteProblem(text);
  if (problem) throw new ApiError(400, problem);
  return text;
}

/** When to remind someone. Undefined leaves it as it was, and null takes it away. */
function parseRemindAt(value: unknown): Date | null | undefined {
  if (value === undefined || value === null) return value;
  const at = new Date(typeof value === "string" ? value : NaN);
  if (!(at.getTime() > Date.now() && at.getTime() < Date.now() + MAX_AHEAD_MS)) {
    throw new ApiError(400, "Choose a day from tomorrow on, within five years");
  }
  return at;
}

export const readNote = (userId: string, contract: string) =>
  prisma.note.findUnique({
    where: { userId_contract: { userId, contract } },
    select: { text: true, sellWhen: true, remindAt: true },
  });

/** Everything someone wrote about their coins, by the name of the coin. */
export async function listNotes(userId: string) {
  const notes = await prisma.note.findMany({
    where: { userId },
    select: { contract: true, text: true, sellWhen: true, remindAt: true },
  });
  const names = await nameCoins(
    userId,
    notes.map((n) => n.contract)
  );
  return notes
    .map((note) => ({ ...note, name: names.get(note.contract)?.name ?? note.contract }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.contract.localeCompare(b.contract));
}

/** Keep what someone wrote about a coin. Without any words, the note is deleted. */
export async function saveNote(
  userId: string,
  contract: string,
  input: { text?: unknown; sellWhen?: unknown; remindAt?: unknown }
) {
  const text = parseNote(input.text);
  // Left out, it stays as it was.
  const sellWhen = input.sellWhen === undefined ? undefined : parseNote(input.sellWhen) || null;
  if (!text && !sellWhen) {
    await prisma.note.deleteMany({ where: { userId, contract } });
    return null;
  }
  const remindAt = parseRemindAt(input.remindAt);
  await withLock(userId, async (tx) => {
    const others = await tx.note.count({ where: { userId, contract: { not: contract } } });
    if (others >= MAX_NOTES) throw new ApiError(400, `You can have up to ${MAX_NOTES} notes`);
    await tx.note.upsert({
      where: { userId_contract: { userId, contract } },
      create: { userId, contract, text, sellWhen, remindAt },
      update: { text, sellWhen, remindAt },
    });
  });
  return text;
}

/**
 * Remind people of notes whose day has come. What they wrote stays out of it, as others can see a
 * phone's screen. Returns how many reminders went out.
 */
export async function sendNoteReminders(now = new Date()): Promise<number> {
  const due = await prisma.note.findMany({
    where: { remindAt: { lte: now }, user: WATCHED_USER },
    orderBy: { remindAt: "asc" },
    take: MAX_PER_RUN,
  });
  let sent = 0;
  for (const { userId, contract, remindAt } of due) {
    // Only the run that takes it away sends it, even when two overlap.
    const { count } = await prisma.note.updateMany({
      where: { userId, contract, remindAt },
      data: { remindAt: null },
    });
    if (count === 0) continue;
    try {
      const name = (await nameCoins(userId, [contract])).get(contract)?.name ?? contract;
      await notify({
        userId,
        path: `/portfolio/${encodeURIComponent(contract)}`,
        title: `Your note about ${name}`,
        message: "You wanted to be reminded of it today. Open the coin to read what you wrote.",
      });
      sent++;
    } catch (err) {
      logError("[notes] Reminder failed:", err);
      // The next run tries again, unless another day was picked meanwhile.
      await prisma.note.updateMany({
        where: { userId, contract, remindAt: null },
        data: { remindAt },
      });
    }
  }
  return sent;
}
