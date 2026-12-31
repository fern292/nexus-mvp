import { ApiError } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";
import { readSheet } from "@/lib/read-family-sheet";
import { isKeeper, type KeptPlace } from "@/lib/where-kept";

/** Every place with coins, and who has its keys. */
export async function readKept(userId: string): Promise<KeptPlace[]> {
  const select = { id: true, keeper: true };
  const [sheet, wallets, portfolios] = await Promise.all([
    readSheet(userId),
    prisma.wallet.findMany({ where: { userId }, select }),
    prisma.portfolio.findMany({ where: { userId }, select }),
  ]);
  const keepers = new Map([...wallets, ...portfolios].map((p) => [p.id, p.keeper]));
  return sheet.map((place) => {
    const keeper = keepers.get(place.id);
    return { ...place, keeper: isKeeper(keeper) ? keeper : null };
  });
}

/** Say who has the keys of a wallet, or of a portfolio kept by hand. Null takes it back. */
export async function setKeeper(userId: string, id: unknown, keeper: unknown): Promise<void> {
  if (typeof id !== "string" || (keeper !== null && !isKeeper(keeper))) {
    throw new ApiError(400, "Choose where these coins are kept");
  }
  const change = { where: { id, userId }, data: { keeper } };
  const { count } = await prisma.wallet.updateMany(change);
  if (count > 0) return;
  const typed = await prisma.portfolio.updateMany(change);
  if (typed.count === 0) throw new ApiError(404, "This wallet or portfolio isn't there anymore");
}
