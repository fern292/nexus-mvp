import { Prisma } from "@prisma/client";
import { lock, PREFIX } from "@/lib/lock";
import { logError } from "@/lib/log";
import { prisma } from "@/lib/prisma";

/** What other rows are found by, which has to be locked before anyone signs in. */
const FIRST = [
  ["User", "signInAddress"],
  ["Wallet", "address"],
  ["PushDevice", "endpoint"],
  ["Purchase", "place"],
] as const;
const REST = [
  ["Wallet", "ensName"],
  ["Wallet", "label"],
  ["Note", "text"],
  ["Move", "from"],
  ["Move", "to"],
  ["PushDevice", "p256dh"],
  ["PushDevice", "auth"],
  ["Notification", "title"],
  ["Notification", "message"],
  ["Feedback", "message"],
] as const;
const AT_ONCE = 500;
const MAX_ROUNDS = 20;

/** Lock one column where that hasn't happened yet. Returns how many rows it did. */
async function lockColumn(table: string, column: string): Promise<number> {
  // Both come from the lists above, never from anyone's input.
  const [t, c] = [Prisma.raw(`"${table}"`), Prisma.raw(`"${column}"`)];
  let done = 0;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const rows = await prisma.$queryRaw<Array<{ place: string; plain: string }>>`
      SELECT ctid::text AS place, ${c} AS plain FROM ${t}
      WHERE ${c} IS NOT NULL AND NOT starts_with(${c}, ${PREFIX}) LIMIT ${AT_ONCE}`;
    if (rows.length === 0) break;
    const made = rows.map(({ plain }) => lock(column, plain));
    // Without a key, everything stays as it is.
    if (made[0] === rows[0].plain) break;
    // A row that changed meanwhile has another place, and its turn comes in the next round.
    done += await prisma.$executeRaw`
      UPDATE ${t} AS old SET ${c} = made.value
      FROM unnest(${rows.map((r) => r.place)}::text[], ${rows.map((r) => r.plain)}::text[], ${made}::text[])
        AS made(place, plain, value)
      WHERE old.ctid = made.place::tid AND old.${c} = made.plain`;
    if (rows.length < AT_ONCE) break;
  }
  return done;
}

/**
 * Lock what was written before there was a key. Runs when a server starts, and with the scheduled
 * job for whatever an older version of the site wrote after that.
 */
export async function lockStored(which: "first" | "all"): Promise<number> {
  let done = 0;
  for (const [table, column] of which === "first" ? FIRST : [...FIRST, ...REST]) {
    try {
      done += await lockColumn(table, column);
    } catch (err) {
      // One table is no reason to leave the others open.
      logError(`[lock] ${table}.${column} failed:`, err);
    }
  }
  return done;
}
