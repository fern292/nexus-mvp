import { ApiError } from "@/lib/api";
import { nameCoins, type NamedCoin } from "@/lib/coin-names";
import { isCoinKey } from "@/lib/networks";
import { isSpeck, type Move } from "@/lib/position";
import { prisma } from "@/lib/prisma";
import { parseAmount, parseDay, parsePlace } from "@/lib/purchases";
import { withLock } from "@/lib/scope";

export const MAX_MOVES = 2000;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Check what someone wrote down about a move. The coin is checked by whoever calls this. */
export function parseMove(body: Record<string, unknown>) {
  const amount = parseAmount(body.amount);
  const from = parsePlace(body.from);
  const to = parsePlace(body.to);
  if (!from || !to) throw new ApiError(400, "Say where the coins were and where they went");
  if (same(from, to)) throw new ApiError(400, "Those are the same place");
  return { movedOn: parseDay(body.day), amount, from, to };
}

const toMove = (row: { id: string; movedOn: Date; amount: number; from: string; to: string }) =>
  ({
    id: row.id,
    day: row.movedOn.toISOString().slice(0, 10),
    amount: row.amount,
    from: row.from,
    to: row.to,
  }) satisfies Move;

/** All of someone's moves by coin, the earliest first. */
export async function groupMoves(userId: string): Promise<Map<string, Move[]>> {
  const rows = await prisma.move.findMany({
    where: { userId },
    orderBy: [{ movedOn: "asc" }, { createdAt: "asc" }],
  });
  const byContract = new Map<string, Move[]>();
  for (const row of rows) {
    const own = byContract.get(row.contract);
    if (own) own.push(toMove(row));
    else byContract.set(row.contract, [toMove(row)]);
  }
  return byContract;
}

export interface NamedMove extends Move {
  coin: NamedCoin;
}

/** Every move with its coin, the latest first. */
export async function listMoves(userId: string): Promise<NamedMove[]> {
  const byContract = await groupMoves(userId);
  const names = await nameCoins(userId, [...byContract.keys()]);
  return [...byContract]
    .flatMap(([contract, moves]) => {
      const coin = names.get(contract) ?? { contract, id: null, symbol: "", name: contract };
      return moves.map((move) => ({ ...move, coin }));
    })
    .sort((a, b) => b.day.localeCompare(a.day));
}

/**
 * Write down one or more moves. Ones that are there already are passed over, because a move
 * between two wallets is in the history of both.
 */
export async function addMoves(userId: string, input: unknown): Promise<{ ids: string[] }> {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MOVES) {
    throw new ApiError(400, "There are no moves to write down");
  }
  const moves = input.map((row) => {
    const body = (row ?? {}) as Record<string, unknown>;
    const contract = String(body.contract);
    if (contract.length > 200 || !isCoinKey(contract)) throw new ApiError(400, "Choose a coin");
    return { contract, ...parseMove(body) };
  });
  return withLock(userId, async (tx) => {
    const there = await tx.move.findMany({ where: { userId } });
    const known = (move: (typeof moves)[number]) =>
      there.some(
        (t) =>
          t.contract === move.contract &&
          t.movedOn.getTime() === move.movedOn.getTime() &&
          same(t.from, move.from) &&
          same(t.to, move.to) &&
          isSpeck(Math.abs(t.amount - move.amount), move.amount)
      );
    // Two equal ones in one history really happened twice.
    const added = moves.filter((move) => !known(move));
    if (there.length + added.length > MAX_MOVES) {
      throw new ApiError(400, `You can keep up to ${MAX_MOVES} moves`);
    }
    const rows = await tx.move.createManyAndReturn({
      data: added.map((move) => ({ userId, ...move })),
      select: { id: true },
    });
    return { ids: rows.map((r) => r.id) };
  });
}

/** Take back several at once, such as those of an import. */
export async function removeMoves(userId: string, ids: string[]): Promise<number> {
  const { count } = await prisma.move.deleteMany({
    where: { userId, id: { in: ids.slice(0, MAX_MOVES) } },
  });
  return count;
}

export async function removeMove(userId: string, id: string) {
  const { count } = await prisma.move.deleteMany({ where: { id, userId } });
  if (count === 0) throw new ApiError(404, "Move not found");
}
