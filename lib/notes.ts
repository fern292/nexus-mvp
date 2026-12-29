import { ApiError } from "@/lib/api";
import { noteProblem } from "@/lib/note-text";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/scope";

export const MAX_NOTES = 500;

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

export async function readNote(userId: string, contract: string): Promise<string | null> {
  const note = await prisma.note.findUnique({
    where: { userId_contract: { userId, contract } },
    select: { text: true },
  });
  return note?.text ?? null;
}

/** Keep what someone wrote about a coin. Without any text, the note is deleted. */
export async function saveNote(userId: string, contract: string, value: unknown) {
  const text = parseNote(value);
  if (!text) {
    await prisma.note.deleteMany({ where: { userId, contract } });
    return null;
  }
  await withLock(userId, async (tx) => {
    const others = await tx.note.count({ where: { userId, contract: { not: contract } } });
    if (others >= MAX_NOTES) throw new ApiError(400, `You can have up to ${MAX_NOTES} notes`);
    await tx.note.upsert({
      where: { userId_contract: { userId, contract } },
      create: { userId, contract, text },
      update: { text },
    });
  });
  return text;
}
