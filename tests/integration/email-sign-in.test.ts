import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/auth/email/route";
import { authOptions } from "@/lib/auth";
import { runScheduledCheck } from "@/lib/cron";
import { readEmail } from "@/lib/email-code";
import { prisma } from "@/lib/prisma";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined }),
}));

setUpTestWorld();

const EMAIL = "someone@example.com";
const ask = (email: unknown, ip = "203.0.113.1") =>
  POST(
    new NextRequest("https://nexus.test/api/auth/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ email }),
    })
  );
const lastCode = () =>
  (fake.state.emails as unknown as { text: string }[]).at(-1)!.text.slice(0, 6);
const other = (code: string) => (code === "123456" ? "654321" : "123456");

type Authorize = (credentials: object, req: object) => Promise<{ id: string } | null>;
const provider = authOptions.providers.find(
  (p) => (p as unknown as { options: { id: string } }).options.id === "email"
) as unknown as { options: { authorize: Authorize } };
let visitor = 0;
/** From another place each time, so that only the limits of the code itself count. */
const enter = (email: string, code: string) =>
  provider.options.authorize(
    { email, code },
    { headers: { "x-forwarded-for": `198.51.100.${++visitor}` } }
  );

describe("signing in with a code", () => {
  it("makes an account the first time and finds it again after that", async () => {
    expect((await ask(` ${EMAIL.toUpperCase()} `)).status).toBe(200);
    expect(fake.state.emails).toMatchObject([
      { to: [EMAIL], from: "Folioheron <hello@nexus.test>", key: "Bearer email-key" },
    ]);
    const first = await enter(EMAIL, lastCode());
    expect(first).toMatchObject({ address: null, email: EMAIL, isDemo: false });
    await ask(EMAIL);
    const code = lastCode();
    expect((await enter(EMAIL, `${code.slice(0, 3)} ${code.slice(3)}`))?.id).toBe(first?.id);
    expect(await prisma.portfolio.count({ where: { userId: first?.id } })).toBe(1);
  });

  it("keeps neither the address nor the code readable", async () => {
    await ask(EMAIL);
    const code = lastCode();
    const waiting = JSON.stringify(await prisma.$queryRaw`SELECT * FROM "EmailCode"`);
    expect(waiting).not.toContain(EMAIL);
    expect(waiting).not.toContain(code);
    await enter(EMAIL, code);
    expect(JSON.stringify(await prisma.$queryRaw`SELECT * FROM "User"`)).not.toContain(EMAIL);
  });

  it("takes a code once, also when it is sent in twice at the same time", async () => {
    await ask(EMAIL);
    const code = lastCode();
    const both = await Promise.all([enter(EMAIL, code), enter(EMAIL, code)]);
    expect(both.filter(Boolean)).toHaveLength(1);
    expect(await enter(EMAIL, code)).toBeNull();
  });

  it("gives up on a code after five wrong tries", async () => {
    await ask(EMAIL);
    const code = lastCode();
    for (let i = 0; i < 5; i++) expect(await enter(EMAIL, other(code))).toBeNull();
    expect(await enter(EMAIL, code)).toBeNull();
    expect(await prisma.user.count()).toBe(0);
  });

  it("refuses a code that is old, was replaced, or belongs to another address", async () => {
    await ask(EMAIL);
    const old = lastCode();
    expect(await enter("else@example.com", old)).toBeNull();
    await ask(EMAIL);
    if (lastCode() !== old) expect(await enter(EMAIL, old)).toBeNull();
    await prisma.emailCode.updateMany({ data: { expires: new Date(0) } });
    expect(await enter(EMAIL, lastCode())).toBeNull();
    await runScheduledCheck();
    expect(await prisma.emailCode.count()).toBe(0);
  });
});

describe("sending codes", () => {
  it("answers the same for an account and for a stranger", async () => {
    await ask(EMAIL);
    await enter(EMAIL, lastCode());
    const [known, unknown] = [await ask(EMAIL), await ask("nobody@example.com")];
    expect(await known.json()).toEqual(await unknown.json());
    expect(known.status).toBe(unknown.status);
  });

  it("sends one address only a few, whoever asks", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await ask(EMAIL, `203.0.113.${i}`)).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
    expect(fake.state.emails).toHaveLength(3);
  });

  it("sends only a few for one visitor", async () => {
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await ask(`n${i}@example.com`)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it("says so when the email service doesn't work, without naming anyone in the log", async () => {
    fake.state.emailDown = true;
    expect((await ask(EMAIL)).status).toBe(502);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(EMAIL);
  });

  it("isn't there without a key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await ask(EMAIL)).status).toBe(404);
    vi.unstubAllEnvs();
  });

  it.each([
    "",
    "no",
    "a@b",
    "a b@example.com",
    "a@example.com, b@example.com",
    "Me <a@example.com>",
    "a@example.com\nBcc: b@example.com",
    null,
    { a: 1 },
  ])("refuses %j as an address", async (input) => {
    expect(readEmail(input)).toBeNull();
    expect((await ask(input)).status).toBe(400);
    expect(fake.state.emails).toHaveLength(0);
  });
});
