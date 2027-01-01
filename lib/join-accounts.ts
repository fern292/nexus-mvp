import { FIRST_PORTFOLIO } from "@/lib/config";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { MAX_ALERTS } from "@/lib/alert-input";
import type { CurrentUser } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import type { JoinOffer } from "@/lib/client-api";
import { keepDemo } from "@/lib/keep-demo";
import { MAX_IMPORTED, MAX_WATCHED } from "@/lib/market";
import { MAX_MOVES } from "@/lib/moves";
import { MAX_NOTE_LENGTH } from "@/lib/note-text";
import { MAX_NOTES } from "@/lib/notes";
import { MAX_PLANS } from "@/lib/plans";
import { MAX_LOANS } from "@/lib/loan-watch";
import { MAX_STEPS } from "@/lib/sell-steps";
import { takeSnapshot } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { MAX_PURCHASES } from "@/lib/purchases";
import { MAX_DEVICES } from "@/lib/push";
import { logError } from "@/lib/log";
import { MAX_PORTFOLIOS, MAX_WALLETS } from "@/lib/tracking";

type Tx = Prisma.TransactionClient;
type Kind = "email" | "wallet";

/** Long enough to read what would happen. */
const MINUTES = 10;
const EXPIRED = "That took too long, or something changed meanwhile. Start again.";

/** What an account has that others can't: the address or the wallet it was just proven with. */
const wayOf = (user: { email: string | null; signInAddress: string | null }, kind: Kind) =>
  kind === "email" ? user.email : user.signInAddress;

const sign = (payload: string, way: string) =>
  createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(`join\0${payload}\0${way}`)
    .digest();

/**
 * After someone showed that a way in is theirs, and it turned out to open another account: what is
 * in that one, and a ticket to join it to the account that is open. The ticket only works for these
 * two accounts, and only while that way in still belongs to the other. Null when it can't be done.
 */
export async function offerToJoin(
  userId: string,
  kind: Kind,
  way: string,
  wantsNews: boolean
): Promise<JoinOffer | null> {
  const [own, other] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.user.findUnique({
      where: kind === "email" ? { email: way } : { signInAddress: way },
      include: {
        _count: { select: { portfolios: true, wallets: true, purchases: true, alerts: true } },
      },
    }),
  ]);
  // With one of its own already, this account would have to lose that one.
  if (!own || !other || own.id === other.id || other.isDemo || wayOf(own, kind)) return null;
  const payload = Buffer.from(
    JSON.stringify([userId, other.id, kind, wantsNews, Date.now() + MINUTES * 60_000])
  ).toString("base64url");
  return {
    ticket: `${payload}.${sign(payload, way).toString("base64url")}`,
    kind,
    has: other._count,
    // The other account's second way in, which this account has one of already.
    drops:
      kind === "email"
        ? Boolean(other.signInAddress && own.signInAddress)
        : Boolean(other.email && own.email),
  };
}

function readTicket(ticket: unknown) {
  const [payload, signature, ...rest] = String(ticket ?? "").split(".");
  if (!payload || !signature || rest.length > 0) throw new ApiError(400, EXPIRED);
  try {
    const [to, from, kind, wantsNews, expires] = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    ) as [string, string, Kind, boolean, number];
    return {
      payload,
      signature: Buffer.from(signature, "base64url"),
      to,
      from,
      kind,
      wantsNews,
      expires,
    };
  } catch {
    throw new ApiError(400, EXPIRED);
  }
}

/**
 * Put everything of one account in another, after which the first is gone. All of it, or nothing.
 * Where both have their own answer to the same question, such as a goal, the open account's counts.
 */
export async function joinAccounts(user: CurrentUser, input: unknown): Promise<void> {
  const ticket = readTicket(input);
  const { to, from, kind, expires } = ticket;
  if (to !== user.id) throw new ApiError(400, EXPIRED);
  await prisma.$transaction(
    async (tx) => {
      // Always in the same order, so that two joins can't wait for each other.
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" IN (${to}, ${from}) ORDER BY "id" FOR UPDATE`;
      const [own, other] = await Promise.all([
        tx.user.findUnique({ where: { id: to } }),
        tx.user.findUnique({ where: { id: from } }),
      ]);
      const way = other && wayOf(other, kind);
      const expected = sign(ticket.payload, way ?? "");
      const isOurs =
        ticket.signature.length === expected.length && timingSafeEqual(ticket.signature, expected);
      if (!own || !other || !way || !isOurs || expires < Date.now() || wayOf(own, kind)) {
        throw new ApiError(400, EXPIRED);
      }

      // Only what the visitor made themselves comes along.
      if (own.isDemo) await keepDemo(tx, to);
      const kept = own.isDemo ? await tx.user.findUniqueOrThrow({ where: { id: to } }) : own;

      // Nobody who has a link should see more than what it was made for.
      await tx.portfolioShare.deleteMany({
        where: { OR: [{ userId: from }, { userId: to, portfolioId: null }] },
      });
      const shared = await joinWallets(tx, to, from);
      await joinTotals(tx, to, from, shared > 0);
      await joinPortfolios(tx, to, from);
      // The empty one a demo without anything of its own is left with
      if (own.isDemo && (await tx.portfolio.count({ where: { userId: to } })) > 1) {
        await tx.portfolio.deleteMany({
          where: {
            userId: to,
            name: FIRST_PORTFOLIO,
            wallets: { none: {} },
            assets: { none: {} },
            purchases: { none: {} },
          },
        });
      }
      await joinTrades(tx, to, from, shared > 0);
      await joinPicks(tx, to, from);
      await joinNotes(tx, to, from);
      const hasMix = (await tx.target.count({ where: { userId: to } })) > 0;
      // Two wanted mixes don't add up to one.
      if (!hasMix) await tx.target.updateMany({ where: { userId: from }, data: { userId: to } });
      const followed = await tx.famousFollow.findMany({ where: { userId: to } });
      await tx.famousFollow.updateMany({
        where: { userId: from, famousId: { notIn: followed.map((f) => f.famousId) } },
        data: { userId: to },
      });
      const moved = { where: { userId: from }, data: { userId: to } };
      await tx.alert.updateMany(moved);
      await tx.notification.updateMany(moved);
      await tx.arrival.updateMany(moved);
      await tx.buyingPlan.updateMany(moved);
      await tx.sellStep.updateMany(moved);
      await tx.watchedLoan.updateMany(moved);
      await tx.pushDevice.updateMany(moved);
      await tx.joinedAccount.updateMany(moved);
      await tx.feedback.updateMany({ where: { visitorId: from }, data: { visitorId: to } });
      const got = await tx.newsDelivery.findMany({ where: { userId: from } });
      await tx.newsDelivery.createMany({
        data: got.map((d) => ({ ...d, userId: to })),
        skipDuplicates: true,
      });
      await checkRoom(tx, to);

      // First the old account goes, as no two can have the same way in.
      await tx.user.delete({ where: { id: from } });
      const signInAddress = kept.signInAddress ?? other.signInAddress;
      const getsEmail = kept.email === null && other.email !== null;
      await tx.user.update({
        where: { id: to },
        data: {
          signInAddress,
          ...(getsEmail && {
            email: other.email,
            newsSince: other.newsSince ?? (ticket.wantsNews ? new Date() : null),
            alertEmails: other.alertEmails,
          }),
          ...(kept.summaryZone === null && {
            summaryZone: other.summaryZone,
            summarySentAt: other.summarySentAt,
          }),
          ...(kept.goalUsd === null && {
            goalUsd: other.goalUsd,
            goalBy: other.goalBy,
            goalReachedAt: other.goalReachedAt,
          }),
          ...(!hasMix && { driftCheckedAt: other.driftCheckedAt }),
        },
      });
      await tx.joinedAccount.create({ data: { oldId: from, userId: to } });
      await tx.wallet.updateMany({ where: { userId: to }, data: { isPrimary: false } });
      if (signInAddress) {
        await tx.wallet.updateMany({
          where: { userId: to, address: signInAddress },
          data: { isPrimary: true },
        });
      }
    },
    { maxWait: 10_000, timeout: 30_000 }
  );
  await takeSnapshot(to).catch((err) => logError("[join] Snapshot failed:", err));
}

/** Wallets both follow become one, in the portfolios of both. Returns how many those are. */
async function joinWallets(tx: Tx, to: string, from: string): Promise<number> {
  const include = { portfolios: { select: { id: true } } };
  const [own, others] = await Promise.all([
    tx.wallet.findMany({ where: { userId: to } }),
    tx.wallet.findMany({ where: { userId: from }, include }),
  ]);
  const known = new Map(own.map((w) => [w.address, w]));
  let shared = 0;
  for (const wallet of others) {
    const same = known.get(wallet.address);
    if (!same) continue;
    shared++;
    await tx.wallet.update({
      where: { id: same.id },
      data: {
        portfolios: { connect: wallet.portfolios },
        label: same.label ?? wallet.label,
        keeper: same.keeper ?? wallet.keeper,
        rewardsUntil: same.rewardsUntil ?? wallet.rewardsUntil,
        swapsUntil: same.swapsUntil ?? wallet.swapsUntil,
      },
    });
    await tx.wallet.delete({ where: { id: wallet.id } });
  }
  await tx.wallet.updateMany({ where: { userId: from }, data: { userId: to } });
  return shared;
}

/**
 * What everything together was worth over time. At each moment that is the last known total of both.
 * With a wallet in both it would be counted twice, so then only the open account's line stays.
 */
async function joinTotals(tx: Tx, to: string, from: string, hasShared: boolean) {
  const totals = (userId: string) =>
    tx.portfolioSnapshot.findMany({
      where: { userId, portfolioId: null },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, totalUsd: true },
    });
  if (!hasShared) {
    const [own, others] = [await totals(to), await totals(from)];
    const all = [
      ...own.map((s) => ({ ...s, isOwn: true })),
      ...others.map((s) => ({ ...s, isOwn: false })),
    ].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    let [mine, theirs] = [0, 0];
    const data = all.map(({ createdAt, totalUsd, isOwn }) => {
      if (isOwn) mine = Number(totalUsd);
      else theirs = Number(totalUsd);
      return { userId: to, createdAt, totalUsd: (mine + theirs).toFixed(2), data: {} };
    });
    await tx.portfolioSnapshot.deleteMany({ where: { userId: to, portfolioId: null } });
    await tx.portfolioSnapshot.createMany({ data });
  }
  await tx.portfolioSnapshot.updateMany({
    where: { userId: from, portfolioId: { not: null } },
    data: { userId: to },
  });
}

/** All portfolios with something in them. Of two with the same name, the other account's gets a number. */
async function joinPortfolios(tx: Tx, to: string, from: string) {
  const isUsed = { _count: { select: { wallets: true, assets: true, purchases: true } } };
  const find = (userId: string) =>
    tx.portfolio.findMany({ where: { userId }, include: isUsed, orderBy: { createdAt: "asc" } });
  const [own, others] = [await find(to), await find(from)];
  const isEmpty = ({ _count: c }: (typeof own)[number]) => c.wallets + c.assets + c.purchases === 0;
  const names = new Map(own.map((p) => [p.name.toLowerCase(), p]));
  for (const portfolio of others) {
    // Nothing is lost with it. It goes when the account does.
    if (isEmpty(portfolio)) continue;
    let { name } = portfolio;
    const same = names.get(name.toLowerCase());
    if (same && isEmpty(same)) await tx.portfolio.delete({ where: { id: same.id } });
    else {
      for (let n = 2; names.has(name.toLowerCase()); n++) {
        name = `${portfolio.name.slice(0, 36)} ${n}`;
      }
    }
    names.set(name.toLowerCase(), portfolio);
    await tx.portfolio.update({ where: { id: portfolio.id }, data: { userId: to, name } });
  }
}

/** Rows of `others` that `own` doesn't have yet. Two equal ones in one account really happened twice. */
function missingIn<T extends { id: string }>(own: T[], others: T[], key: (row: T) => string) {
  const counts = new Map<string, number>();
  for (const row of own) counts.set(key(row), (counts.get(key(row)) ?? 0) + 1);
  const isKnown = (row: T) => {
    const left = counts.get(key(row)) ?? 0;
    counts.set(key(row), left - 1);
    return left > 0;
  };
  return others.filter((row) => !isKnown(row)).map((row) => row.id);
}

/**
 * Purchases, sales and moves. The same file or the same wallet can have been read in both accounts,
 * and what was bought once shouldn't count twice. In a portfolio kept by hand each one belongs to
 * the amount there, so those all stay.
 */
async function joinTrades(tx: Tx, to: string, from: string, hasShared: boolean) {
  const ofBoth = (extra: object) =>
    [
      { userId: to, ...extra },
      { userId: from, ...extra },
    ] as const;
  const [own, others] = await Promise.all(
    ofBoth({ portfolioId: null }).map((where) => tx.purchase.findMany({ where }))
  );
  const trades = missingIn(own, others, (t) =>
    JSON.stringify([
      t.contract,
      t.kind,
      t.boughtOn,
      t.amount.toPrecision(10),
      t.isReward,
      // Read from one wallet, it can go by another name in each account.
      hasShared || t.place,
    ])
  );
  await tx.purchase.updateMany({
    where: { userId: from, OR: [{ portfolioId: { not: null } }, { id: { in: trades } }] },
    data: { userId: to },
  });
  const [ownMoves, otherMoves] = await Promise.all(
    ofBoth({}).map((where) => tx.move.findMany({ where }))
  );
  const moves = missingIn(ownMoves, otherMoves, (m) =>
    JSON.stringify([
      m.contract,
      m.movedOn,
      m.amount.toPrecision(10),
      m.from.toLowerCase(),
      m.to.toLowerCase(),
    ])
  );
  await tx.move.updateMany({ where: { id: { in: moves } }, data: { userId: to } });
}

/** Coins that are watched or were added to the list. */
async function joinPicks(tx: Tx, to: string, from: string) {
  const [own, others] = await Promise.all(
    [to, from].map((userId) => tx.marketPick.findMany({ where: { userId } }))
  );
  const known = new Map(own.map((p) => [p.contract, p]));
  for (const pick of others) {
    const same = known.get(pick.contract);
    if (!same) continue;
    await tx.marketPick.update({
      where: { id: same.id },
      data: {
        isWatched: same.isWatched || pick.isWatched,
        isImported: same.isImported || pick.isImported,
      },
    });
  }
  await tx.marketPick.updateMany({
    where: { userId: from, contract: { notIn: [...known.keys()] } },
    data: { userId: to },
  });
}

/** Two notes about one coin become one. */
async function joinNotes(tx: Tx, to: string, from: string) {
  const [own, others] = await Promise.all(
    [to, from].map((userId) => tx.note.findMany({ where: { userId } }))
  );
  const known = new Map(own.map((n) => [n.contract, n]));
  for (const { contract, text, sellWhen, remindAt } of others) {
    const same = known.get(contract);
    if (!same) continue;
    const join = (a: string | null, b: string | null) =>
      a && b && a !== b ? `${a}\n\n${b}` : a || b;
    const both = join(same.text, text) ?? "";
    const sell = join(same.sellWhen, sellWhen);
    if (Math.max(both.length, sell?.length ?? 0) > MAX_NOTE_LENGTH) {
      throw new ApiError(
        400,
        "Both accounts have a long note about the same coin. Make one of them shorter first."
      );
    }
    await tx.note.update({
      where: { userId_contract: { userId: to, contract } },
      data: { text: both, sellWhen: sell, remindAt: same.remindAt ?? remindAt },
    });
  }
  await tx.note.updateMany({
    where: { userId: from, contract: { notIn: [...known.keys()] } },
    data: { userId: to },
  });
}

/** Joining is no way around what one account can have. */
async function checkRoom(tx: Tx, userId: string) {
  const where = { userId };
  const refuse = (message: string) => {
    throw new ApiError(400, message);
  };
  if ((await tx.portfolio.count({ where })) > MAX_PORTFOLIOS) {
    refuse(`Together they have more than ${MAX_PORTFOLIOS} portfolios. Delete some first.`);
  }
  if ((await tx.wallet.count({ where })) > MAX_WALLETS) {
    refuse(`Together they follow more than ${MAX_WALLETS} wallets. Remove some first.`);
  }
  if ((await tx.alert.count({ where })) > MAX_ALERTS) {
    refuse(`Together they have more than ${MAX_ALERTS} alerts. Delete some first.`);
  }
  const isTooMuch =
    (await tx.purchase.count({ where })) > MAX_PURCHASES ||
    (await tx.move.count({ where })) > MAX_MOVES ||
    (await tx.note.count({ where })) > MAX_NOTES ||
    (await tx.buyingPlan.count({ where })) > MAX_PLANS ||
    (await tx.sellStep.count({ where })) > MAX_STEPS ||
    (await tx.watchedLoan.count({ where })) > MAX_LOANS ||
    (await tx.marketPick.count({ where: { userId, isWatched: true } })) > MAX_WATCHED ||
    (await tx.marketPick.count({ where: { userId, isImported: true } })) > MAX_IMPORTED;
  if (isTooMuch) {
    refuse("Together they have more than fits in one account. Delete what you don't need first.");
  }
  // The devices that were switched on longest ago make room, as they always do.
  const old = await tx.pushDevice.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: MAX_DEVICES,
    select: { id: true },
  });
  await tx.pushDevice.deleteMany({ where: { id: { in: old.map((d) => d.id) } } });
}
