import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/account/ways/route";
import { GET, POST } from "@/app/api/newsletter/route";
import { POST as unsubscribe } from "@/app/api/newsletter/unsubscribe/route";
import { GET as settings, PUT as saveSettings } from "@/app/api/settings/route";
import { sendDueNews } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";
import { stopToken } from "@/lib/stop-emails";
import { answer, request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));

setUpTestWorld();

interface Sent {
  to: string[];
  subject: string;
  text: string;
  html: string;
  headers: Record<string, string>;
}
const emails = () => fake.state.emails as unknown as Sent[];
const OLD = new Date("2026-01-01");
const LETTER = {
  subject: "What's new",
  body: "Hello & welcome.\n\nSee https://nexus.test/market.",
};
let owner = "";

const join = (n: number, newsSince: Date | null = OLD) =>
  prisma.user.create({ data: { email: `reader${n}@example.com`, newsSince } });
const signInAs = (id: string, isDemo = false) => {
  session.user = { id, address: WALLET, email: null, isDemo };
};
const write = (extra: object) => POST(request("/api/newsletter", { ...LETTER, ...extra }));
/** What is sent after the answer is out. */
const settle = () =>
  vi.waitFor(async () => {
    expect(await prisma.newsletter.count({ where: { finishedAt: null } })).toBe(0);
  });

beforeEach(async () => {
  vi.stubEnv("OWNER_ADDRESS", WALLET);
  vi.stubEnv("NEWS_PER_DAY", "80");
  ({ id: owner } = await createUser());
  signInAs(owner);
});

describe("the newsletter", () => {
  it("goes once to everyone who asked for it, and to nobody else", async () => {
    await Promise.all([join(1), join(2), join(3, null)]);
    await answer(write({ toAll: true }));
    await settle();
    expect(await sendDueNews()).toBe(0);
    expect(
      emails()
        .map((e) => e.to[0])
        .sort()
    ).toEqual(["reader1@example.com", "reader2@example.com"]);
    // One at a time, so nobody sees who else is on the list.
    expect(emails().every((e) => e.to.length === 1)).toBe(true);
    const overview = await answer(GET());
    expect(overview).toMatchObject({ joined: 2, missing: [], letters: [{ sent: 2 }] });
    expect(JSON.stringify(overview)).not.toContain("example.com");
    await answer(write({ toAll: true }), 409);
  });

  it("has a way out, a postal address and links, and nothing that runs", async () => {
    await join(1);
    const body = "<script>alert(1)</script>\n\nSee https://nexus.test/market?a=1&b=2.";
    await answer(write({ body, toAll: true }));
    await settle();
    const [{ text, html, headers }] = emails();
    expect(html).not.toContain("<script");
    expect(html).toContain('href="https://nexus.test/market?a=1&amp;b=2"');
    for (const part of [text, html]) {
      expect(part).toContain("1 Test Street, Testville");
      expect(part).toContain("https://nexus.test/unsubscribe?u=");
    }
    expect(headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  });

  it("sends only so many a day, and the rest later, also when two runs meet", async () => {
    vi.stubEnv("NEWS_PER_DAY", "3");
    for (let i = 0; i < 5; i++) await join(i);
    await prisma.newsletter.create({ data: LETTER });
    await Promise.all([sendDueNews(), sendDueNews()]);
    const first = emails().length;
    expect(first).toBeGreaterThanOrEqual(3);
    await prisma.newsDelivery.updateMany({ data: { sentAt: OLD } });
    await sendDueNews();
    await prisma.newsDelivery.updateMany({ data: { sentAt: OLD } });
    await sendDueNews();
    expect(new Set(emails().map((e) => e.to[0])).size).toBe(5);
    expect(emails()).toHaveLength(5);
  });

  it("tries again later when the email service refuses", async () => {
    await join(1);
    fake.state.emailDown = true;
    await prisma.newsletter.create({ data: LETTER });
    expect(await sendDueNews()).toBe(0);
    fake.state.emailDown = false;
    expect(await sendDueNews()).toBe(1);
    expect(emails()).toHaveLength(1);
  });

  it("skips who joined after it was written", async () => {
    await prisma.newsletter.create({ data: { ...LETTER, createdAt: OLD } });
    await join(1, new Date());
    expect(await sendDueNews()).toBe(0);
  });

  it("sends a test to the owner alone", async () => {
    await join(1);
    await answer(write({}), 400);
    await prisma.user.update({ where: { id: owner }, data: { email: "owner@example.com" } });
    await answer(write({}));
    expect(emails()).toMatchObject([{ to: ["owner@example.com"], subject: "[Test] What's new" }]);
    expect(await prisma.newsletter.count()).toBe(0);
  });

  it("isn't sent without a postal address, or empty, or by anyone else", async () => {
    const { id } = await join(1);
    await answer(write({ subject: " ", toAll: true }), 400);
    await answer(write({ body: "", toAll: true }), 400);
    await answer(write({ subject: "a\nBcc: b@example.com", toAll: true }), 400);
    vi.stubEnv("NEWS_ADDRESS", "");
    await answer(write({ toAll: true }), 400);
    vi.stubEnv("NEWS_ADDRESS", "1 Test Street");
    vi.stubEnv("OWNER_ADDRESS", "");
    await answer(GET(), 404);
    await answer(write({ toAll: true }), 404);
    signInAs(id);
    await answer(write({ toAll: true }), 404);
    expect(emails()).toHaveLength(0);
  });
});

describe("asking for news and stopping it", () => {
  const isOn = async (id: string) =>
    (await prisma.user.findUniqueOrThrow({ where: { id } })).newsSince !== null;
  const stop = (u: string) =>
    unsubscribe(request(`/api/newsletter/unsubscribe?u=${encodeURIComponent(u)}`, {}));

  it("stops with the link, without signing in, and only for whom it was made", async () => {
    const [a, b] = [await join(1), await join(2)];
    session.user = null;
    await answer(stop(stopToken("news", a.id)));
    expect([await isOn(a.id), await isOn(b.id)]).toEqual([false, true]);
    const forged = `${b.id}.${stopToken("news", a.id).split(".")[1]}`;
    for (const bad of [forged, b.id, `${b.id}.`, "", `${stopToken("news", b.id)}.x`]) {
      await answer(stop(bad), 400);
    }
    expect(await isOn(b.id)).toBe(true);
  });

  it("is a switch in Settings, for those with an email address", async () => {
    const put = (wantsNews: unknown) =>
      saveSettings(request("/api/settings", { wantsNews }, "PUT"));
    await answer(put(true));
    expect(await isOn(owner)).toBe(false);
    await prisma.user.update({ where: { id: owner }, data: { email: "owner@example.com" } });
    expect(await answer(settings())).toMatchObject({ wantsNews: false });
    await answer(put(true));
    expect(await answer(settings())).toMatchObject({ wantsNews: true });
    await answer(put("yes"), 400);
    await answer(put(false));
    expect(await isOn(owner)).toBe(false);
  });

  it("ends when the email address is taken away", async () => {
    await prisma.user.update({
      where: { id: owner },
      data: { email: "owner@example.com", newsSince: OLD },
    });
    await answer(DELETE(request("/api/account/ways", { kind: "email" }, "DELETE")));
    expect(await isOn(owner)).toBe(false);
  });
});
