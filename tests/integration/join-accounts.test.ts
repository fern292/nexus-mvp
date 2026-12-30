import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/account/join/route";
import { PUT } from "@/app/api/account/ways/route";
import type { JoinOffer } from "@/lib/client-api";
import { sendCode } from "@/lib/email-code";
import { makeTr } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { stopEmails, stopToken } from "@/lib/stop-emails";
import { request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));

setUpTestWorld();

const EMAIL = "someone@example.com";
const SHARED = "0x00000000000000000000000000000000000000aa";
const THEIRS = "0x00000000000000000000000000000000000000bb";
const ETH = "native";
const day = (d: number) => new Date(Date.UTC(2026, 0, d));
let id = "";
let other = "";
let asked = 0;

/** Prove the other account's email address while the first account is open. */
async function getOffer(news = false): Promise<JoinOffer> {
  await sendCode(EMAIL, `203.0.113.${++asked}`, makeTr("en", null));
  const code = (fake.state.emails as unknown as { text: string }[]).at(-1)!.text.slice(0, 6);
  const res = await PUT(request("/api/account/ways", { email: EMAIL, code, news }));
  expect(res.status).toBe(200);
  const json = await res.json();
  expect(json.status).toBe("taken");
  return json.offer;
}
const join = (ticket: unknown) => POST(request("/api/account/join", { ticket }, "POST"));
const trade = (userId: string, d: number, amount: number, portfolioId: string | null = null) => ({
  userId,
  contract: ETH,
  boughtOn: day(d),
  amount,
  paidUsd: 100,
  portfolioId,
});

beforeEach(async () => {
  ({ id } = await createUser());
  ({ id: other } = await prisma.user.create({ data: { email: EMAIL } }));
  await prisma.portfolio.deleteMany();
  await prisma.wallet.deleteMany();
  session.user = { id, address: WALLET, email: null, isDemo: false };
});

describe("joining two accounts", () => {
  it("moves everything over, and counts what both have once", async () => {
    const make = (userId: string, name: string, address?: string, label?: string) =>
      prisma.portfolio.create({
        data: {
          userId,
          name,
          isSynced: Boolean(address),
          ...(address && { wallets: { create: { address, userId, label } } }),
        },
      });
    await make(id, "Main", SHARED);
    await make(id, "Savings");
    const theirs = await make(other, "main", SHARED, "Cold");
    const hand = await prisma.portfolio.create({
      data: {
        userId: other,
        name: "Savings",
        assets: { create: { contract: ETH, balance: "5" } },
      },
    });
    await make(other, "Nothing in it");
    await make(other, "Far", THEIRS);
    await prisma.purchase.createMany({
      data: [
        trade(id, 1, 1),
        trade(id, 2, 2),
        trade(other, 1, 1),
        trade(other, 1, 1),
        trade(other, 3, 3),
        trade(other, 2, 2, hand.id),
      ],
    });
    const move = { contract: ETH, movedOn: day(4), amount: 1, from: "Coinbase", to: "Cold" };
    await prisma.move.createMany({
      data: [
        { ...move, userId: id },
        { ...move, from: "coinbase", userId: other },
        { ...move, amount: 2, userId: other },
      ],
    });
    await prisma.alert.create({ data: { userId: other, type: "PRICE_ABOVE", contract: ETH } });
    await prisma.note.createMany({
      data: [
        { userId: id, contract: ETH, text: "Mine" },
        { userId: other, contract: ETH, text: "Theirs", remindAt: day(9) },
        { userId: other, contract: "coin:kaspa", text: "Only there" },
      ],
    });
    const pick = { symbol: "KAS", name: "Kaspa", contract: "coin:kaspa" };
    await prisma.marketPick.createMany({
      data: [
        { ...pick, userId: id, isImported: true },
        { ...pick, userId: other, isWatched: true },
        { ...pick, contract: "coin:solana", userId: other, isWatched: true },
      ],
    });
    await prisma.target.create({ data: { userId: id, contract: ETH, percent: 60 } });
    await prisma.target.create({ data: { userId: other, contract: ETH, percent: 90 } });
    await prisma.user.update({ where: { id: other }, data: { goalUsd: 500, alertEmails: "es" } });

    const link = (userId: string, portfolioId: string | null, linkKey: string) =>
      prisma.portfolioShare.create({ data: { userId, portfolioId, linkKey } });
    const main = await prisma.portfolio.findFirstOrThrow({ where: { userId: id, name: "Main" } });
    await link(id, main.id, "stays");
    await link(id, null, "would show more");
    await link(other, null, "goes");
    await link(other, hand.id, "goes too");

    const offer = await getOffer(true);
    expect(offer).toMatchObject({
      kind: "email",
      drops: false,
      has: { portfolios: 4, wallets: 2, purchases: 4, alerts: 1 },
    });
    // Nothing happens before they say so.
    expect(await prisma.portfolio.count({ where: { userId: id } })).toBe(2);
    expect((await join(offer.ticket)).status).toBe(200);

    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.portfolioShare.findMany({ select: { linkKey: true } })).toEqual([
      { linkKey: "stays" },
    ]);
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    expect(user).toMatchObject({
      signInAddress: WALLET,
      email: EMAIL,
      goalUsd: 500,
      alertEmails: "es",
    });
    expect(user.newsSince).not.toBeNull();
    const portfolios = await prisma.portfolio.findMany({
      where: { userId: id },
      orderBy: { name: "asc" },
      include: { wallets: true },
    });
    expect(portfolios.map((p) => [p.name, p.wallets.map((w) => w.address)])).toEqual(
      [
        ["Far", [THEIRS]],
        ["Main", [SHARED]],
        ["Savings", []],
        ["main 2", [SHARED]],
      ].sort((a, b) => String(a[0]).localeCompare(String(b[0])))
    );
    expect(portfolios.map((p) => p.id)).toEqual(expect.arrayContaining([theirs.id, hand.id]));
    const wallets = await prisma.wallet.findMany();
    expect(wallets.map((w) => [w.address, w.label, w.userId]).sort()).toEqual([
      [SHARED, "Cold", id],
      [THEIRS, null, id],
    ]);
    const purchases = await prisma.purchase.findMany({ where: { userId: id } });
    // The day 1 purchase was in both, and the second one there really happened. By hand all stay.
    expect(purchases.map((p) => p.amount).sort()).toEqual([1, 1, 2, 2, 3]);
    const moves = await prisma.move.findMany({ where: { userId: id } });
    expect(moves.map((m) => m.amount).sort()).toEqual([1, 2]);
    expect(await prisma.alert.count({ where: { userId: id } })).toBe(1);
    const notes = await prisma.note.findMany({ orderBy: { contract: "asc" } });
    expect(notes.map((n) => [n.contract, n.text, n.remindAt])).toEqual([
      ["coin:kaspa", "Only there", null],
      [ETH, "Mine\n\nTheirs", day(9)],
    ]);
    const picks = await prisma.marketPick.findMany({ orderBy: { contract: "asc" } });
    expect(picks.map((p) => [p.contract, p.isWatched, p.isImported])).toEqual([
      ["coin:kaspa", true, true],
      ["coin:solana", true, false],
    ]);
    expect((await prisma.target.findMany()).map((t) => t.percent)).toEqual([60]);

    // A second time there is nothing left to join, and old emails can still be stopped.
    expect((await join(offer.ticket)).status).toBe(400);
    expect(await stopEmails(stopToken("alerts", other))).toBe("alerts");
    expect((await prisma.user.findUniqueOrThrow({ where: { id } })).alertEmails).toBeNull();
  });

  it("adds up what both were worth over time", async () => {
    const at = (userId: string, d: number, totalUsd: string) => ({
      userId,
      totalUsd,
      createdAt: day(d),
      data: {},
    });
    await prisma.portfolioSnapshot.createMany({
      data: [at(id, 1, "10"), at(id, 3, "20"), at(other, 2, "5"), at(other, 4, "7.5")],
    });
    expect((await join((await getOffer()).ticket)).status).toBe(200);
    const totals = await prisma.portfolioSnapshot.findMany({ orderBy: { createdAt: "asc" } });
    expect(totals.map((t) => [t.userId, t.totalUsd])).toEqual(
      ["10.00", "15.00", "25.00", "27.50"].map((total) => [id, total])
    );
  });

  it("only takes a ticket from the account it was made for, unchanged and in time", async () => {
    const { ticket } = await getOffer();
    const [payload, signature] = ticket.split(".");
    const parts = JSON.parse(Buffer.from(payload, "base64url").toString());
    const { id: victim } = await prisma.user.create({ data: { email: "victim@example.com" } });
    const forged = Buffer.from(JSON.stringify([parts[0], victim, ...parts.slice(2)]));
    for (const bad of [
      undefined,
      "a.b",
      `${ticket}x`,
      `${payload}.`,
      `${forged.toString("base64url")}.${signature}`,
    ]) {
      expect((await join(bad)).status).toBe(400);
    }
    session.user = { id: victim, address: null, email: "victim@example.com", isDemo: false };
    expect((await join(ticket)).status).toBe(400);
    session.user = { id, address: WALLET, email: null, isDemo: false };
    vi.useFakeTimers({ now: Date.now() + 11 * 60_000, toFake: ["Date"] });
    expect((await join(ticket)).status).toBe(400);
    vi.useRealTimers();
    expect(await prisma.user.count()).toBe(3);
    expect((await join(ticket)).status).toBe(200);
  });

  it("stops working once the address belongs to someone else", async () => {
    const { ticket } = await getOffer();
    await prisma.user.update({ where: { id: other }, data: { email: "new@example.com" } });
    expect((await join(ticket)).status).toBe(400);
    expect(await prisma.user.count()).toBe(2);
  });

  it("changes nothing when both together are too much", async () => {
    await prisma.portfolio.createMany({
      data: Array.from({ length: 12 }, (_, i) => ({ userId: id, name: `A${i}` })),
    });
    for (let i = 0; i < 12; i++) {
      await prisma.portfolio.create({
        data: { userId: other, name: `B${i}`, assets: { create: { contract: ETH } } },
      });
    }
    const res = await join((await getOffer()).ticket);
    expect([res.status, (await res.json()).error]).toEqual([
      400,
      "Together they have more than 20 portfolios. Delete some first.",
    ]);
    expect(await prisma.portfolio.count({ where: { userId: other } })).toBe(12);
    expect(await prisma.user.count()).toBe(2);
  });

  it("joins once when asked twice at the same moment", async () => {
    const { ticket } = await getOffer();
    const answers = await Promise.all([join(ticket), join(ticket)]);
    expect(answers.map((r) => r.status).sort()).toEqual([200, 400]);
  });
});
