import { beforeEach, describe, expect, it, vi } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createSiweMessage } from "viem/siwe";
import { DELETE, PUT } from "@/app/api/account/ways/route";
import { authOptions } from "@/lib/auth";
import { sendCode } from "@/lib/email-code";
import { prisma } from "@/lib/prisma";
import { createNonce } from "@/lib/siwe";
import { makeTr } from "@/lib/language";
import { request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));

setUpTestWorld();

const EMAIL = "someone@example.com";
let id = "";
const known = () =>
  prisma.user.findUniqueOrThrow({ where: { id }, select: { signInAddress: true, email: true } });
const put = async (body: object) => (await PUT(request("/api/account/ways", body))).status;
const remove = async (kind: string) =>
  (await DELETE(request("/api/account/ways", { kind }))).status;

let asked = 0;
async function codeFor(email: string) {
  await sendCode(email, `203.0.113.${++asked}`, makeTr("en", null));
  return (fake.state.emails as unknown as { text: string }[]).at(-1)!.text.slice(0, 6);
}
async function signed(domain = "nexus.test") {
  const account = privateKeyToAccount(generatePrivateKey());
  const message = createSiweMessage({
    address: account.address,
    chainId: 1,
    domain,
    nonce: await createNonce(),
    uri: `https://${domain}`,
    version: "1",
  });
  const signature = await account.signMessage({ message });
  return { address: account.address.toLowerCase(), message, signature };
}

beforeEach(async () => {
  ({ id } = await createUser());
  session.user = { id, address: WALLET, email: null, isDemo: false };
});

describe("ways to sign in", () => {
  it("adds an email address with its code, and only takes away what isn't the last", async () => {
    expect(await remove("wallet")).toBe(400);
    expect(await put({ email: EMAIL, code: await codeFor(EMAIL) })).toBe(200);
    expect(await known()).toEqual({ signInAddress: WALLET, email: EMAIL });
    expect(await remove("wallet")).toBe(200);
    expect(await remove("email")).toBe(400);
    expect(await known()).toEqual({ signInAddress: null, email: EMAIL });
  });

  it("never leaves an account without one when both are removed at once", async () => {
    await prisma.user.update({ where: { id }, data: { email: EMAIL } });
    expect((await Promise.all([remove("wallet"), remove("email")])).sort()).toEqual([200, 400]);
  });

  it("adds a wallet that signed for it", async () => {
    await prisma.user.update({ where: { id }, data: { email: EMAIL, signInAddress: null } });
    const { address, ...proof } = await signed();
    expect(await put(proof)).toBe(200);
    expect(await known()).toEqual({ signInAddress: address, email: EMAIL });
    expect(await put(proof)).toBe(400);
  });

  it("refuses what proves nothing", async () => {
    const code = await codeFor(EMAIL);
    expect(await put({ email: EMAIL, code: code === "123456" ? "654321" : "123456" })).toBe(400);
    expect(await put({ email: "else@example.com", code })).toBe(400);
    expect(await put({ email: EMAIL })).toBe(400);
    expect(await put(await signed("evil.test"))).toBe(400);
    expect(await known()).toEqual({ signInAddress: WALLET, email: null });
  });

  it("changes nothing with one that opens another account", async () => {
    const { address, ...proof } = await signed();
    await prisma.user.create({ data: { email: EMAIL } });
    await prisma.user.create({ data: { signInAddress: address } });
    // That one can be joined, which is a question of its own. See join-accounts.test.ts.
    const res = await PUT(
      request("/api/account/ways", { email: EMAIL, code: await codeFor(EMAIL) })
    );
    expect(await res.json()).toMatchObject({ status: "taken", offer: { kind: "email" } });
    // This account has a wallet already.
    expect(await put(proof)).toBe(409);
    expect(await known()).toEqual({ signInAddress: WALLET, email: null });
  });

  it("takes no wallet in a demo, and no email address in one that can't be kept", async () => {
    await prisma.user.update({ where: { id }, data: { isDemo: true } });
    session.user = { ...session.user, isDemo: true };
    const { message, signature } = await signed();
    expect(await put({ message, signature })).toBe(403);
    expect(await put({ email: EMAIL, code: await codeFor(EMAIL) })).toBe(409);
    expect(await known()).toEqual({ signInAddress: WALLET, email: null });
    expect(await remove("wallet")).toBe(403);
  });

  it("shows a change in the session, from the database and not from the browser", async () => {
    await prisma.user.update({ where: { id }, data: { email: EMAIL } });
    const token = { id, address: WALLET, email: null, isDemo: false };
    const jwt = authOptions.callbacks!.jwt as (p: object) => Promise<object>;
    const sent = { email: "made@up.example", id: "someone-else" };
    expect(await jwt({ token, trigger: "update", session: sent })).toEqual({
      ...token,
      email: EMAIL,
      demoEnds: null,
    });
  });
});
