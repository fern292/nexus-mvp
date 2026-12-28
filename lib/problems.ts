import { after } from "next/server";
import { describeError } from "@/lib/describe-error";
import { ownerAddresses } from "@/lib/owner";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
/** After this long without it, the same problem counts as a new one. */
const OVER_AFTER_MS = 6 * HOUR_MS;
/** A service that Folioheron asks is away for a moment now and then. That is only news when it lasts. */
const LASTS_MS = HOUR_MS;
const LASTS_TIMES = 5;
const TELL_AGAIN_MS = 24 * HOUR_MS;
const WRITE_EVERY_MS = 10 * 1000;
const KEEP_MS = 30 * 24 * HOUR_MS;

/** What the first word of a line in the log is about, in plain words. */
const ABOUT: Record<string, string> = {
  api: "Something a visitor asked for failed",
  browser: "A page stopped working for a visitor",
  auth: "Signing in failed for someone",
  cron: "The regular check had trouble",
  sync: "Reading a wallet failed",
  chain: "Reading a wallet failed",
  wallets: "Reading a wallet failed",
  ens: "Looking up a wallet's name failed",
  prices: "Reading prices failed",
  compare: "Reading prices failed",
  market: "Reading the market list failed",
  tokens: "Looking up a coin failed",
  webhook: "A message from Alchemy couldn't be handled",
  live: "Telling open pages about a change failed",
  push: "Sending a notification to a device failed",
};

/** These are mistakes in Folioheron and not a service being away, so one is enough to hear about. */
const isSerious = (what: string) => /^\[(api|browser|auth)\]|^\[cron\] Run failed/.test(what);

export function explain(what: string): string {
  const topic = what.match(/^\[([\w-]+)\]/)?.[1] ?? "";
  return ABOUT[topic] ?? "Something in the background failed";
}

/** What this server hasn't written down yet, so that a flood of errors isn't one of writes too. */
const waiting = new Map<string, { count: number; writtenAt: number }>();

/** Count something that went wrong. Nobody waits for it, and it never fails. */
export function recordProblem(what: string, detail: string): void {
  // The name of the error, without its message, so that the same one twice is one problem.
  const key = `${what} ${detail.split(":")[0]}`.slice(0, 200);
  const known = waiting.get(key) ?? { count: 0, writtenAt: 0 };
  known.count += 1;
  waiting.set(key, known);
  const now = Date.now();
  if (now - known.writtenAt < WRITE_EVERY_MS) return;
  const { count } = known;
  waiting.set(key, { count: 0, writtenAt: now });
  const write = () =>
    writeProblem({ key, what, detail, count }).catch((err) =>
      // Not through logError, which would end up here again.
      console.error("[problems]", describeError(err))
    );
  try {
    after(write);
  } catch {
    // Outside of a request, such as in a test.
    void write();
  }
}

export async function writeProblem(
  problem: { key: string; what: string; detail: string; count: number },
  now = new Date()
): Promise<void> {
  const { key, what, detail, count } = problem;
  const ago = (ms: number) => new Date(now.getTime() - ms);
  await prisma.problem.updateMany({
    where: { key, lastAt: { lt: ago(OVER_AFTER_MS) } },
    data: { since: now, count: 0 },
  });
  const row = await prisma.problem.upsert({
    where: { key },
    create: { key, what, detail, count, since: now, lastAt: now },
    update: { detail, count: { increment: count }, lastAt: now },
  });
  const lasts = row.since <= ago(LASTS_MS) && row.count >= LASTS_TIMES;
  if (!isSerious(what) && !lasts) return;

  const owners = await prisma.user.findMany({
    where: { signInAddress: { in: ownerAddresses() }, isDemo: false },
    select: { id: true },
  });
  if (owners.length === 0) return;
  // Only one of several servers tells, and not more than once a day.
  const claim = await prisma.problem.updateMany({
    where: { key, OR: [{ toldAt: null }, { toldAt: { lt: ago(TELL_AGAIN_MS) } }] },
    data: { toldAt: now },
  });
  if (claim.count === 0) return;
  for (const { id } of owners) {
    await notify({
      userId: id,
      title: "Folioheron has a problem",
      message: `${explain(what)}. Only you, the owner, get this message.`,
      path: "/problems",
      isPublic: true,
    });
  }
}

export const deleteOldProblems = () =>
  prisma.problem.deleteMany({ where: { lastAt: { lt: new Date(Date.now() - KEEP_MS) } } });
