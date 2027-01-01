import { beforeEach, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/account/ways/route";
import { POST as unsubscribe } from "@/app/api/newsletter/unsubscribe/route";
import { GET as settings, PUT } from "@/app/api/settings/route";
import { MAX_PER_DAY } from "@/lib/alert-emails";
import { sendDueNews } from "@/lib/newsletter";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { stopToken } from "@/lib/stop-emails";
import { answer, request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as object | null, language: "en" }));
vi.mock("next-auth", async (original) => ({
  ...(await original<object>()),
  getServerSession: async () => (session.user ? session : null),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ "accept-language": session.language }),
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
const put = (alertEmails: unknown) => PUT(request("/api/settings", { alertEmails }, "PUT"));
const ARRIVED = {
  title: "LINK arrived",
  message: "1,240.5 LINK ($18,000.00) arrived in Savings.",
};
let userId = "";
/** With alerts by email on, and the first one out of the way. */
const switchOn = async () => {
  await answer(put(true));
  emails().length = 0;
};

beforeEach(async () => {
  vi.stubEnv("NEWS_PER_DAY", "80");
  session.language = "en";
  ({ id: userId } = await createUser());
  await prisma.user.update({ where: { id: userId }, data: { email: "me@example.com" } });
  session.user = { id: userId, address: WALLET, email: "me@example.com", isDemo: false };
});

it("is off until someone switches it on, and shows then that it works", async () => {
  await notify({ userId, ...ARRIVED });
  expect(emails()).toHaveLength(0);
  expect(await answer(settings())).toMatchObject({ alertEmails: false });
  await answer(put("yes"), 400);
  await answer(put(true));
  expect(emails()).toMatchObject([{ to: ["me@example.com"], subject: "Alerts by email are on" }]);
  expect(await answer(settings())).toMatchObject({ alertEmails: true, wantsNews: false });
  await answer(put(false));
  await notify({ userId, ...ARRIVED });
  expect(emails()).toHaveLength(1);
});

it("leaves out how much someone has, but says a price", async () => {
  await switchOn();
  await notify({ userId, ...ARRIVED, path: "/wallets" });
  const [arrived] = emails();
  for (const part of [arrived.text, arrived.html]) {
    expect(part).toContain("LINK");
    expect(part).not.toMatch(/1,240|18,000/);
    expect(part).toContain("https://nexus.test/wallets");
    expect(part).toContain("https://nexus.test/unsubscribe?u=");
  }
  await notify({ userId, title: "LINK is above $10.00", message: "Now $10.10.", isPublic: true });
  expect(emails()[1].subject).toBe("LINK is above $10.00");
  expect(emails()[1].text).toContain("$10.10");
});

it("makes no links or code of what a stranger called a coin", async () => {
  await switchOn();
  await notify({
    userId,
    title: "Free\r\nBcc: x@evil.example",
    message: "<b>Claim</b> at https://evil.example or prize.xyz",
    isPublic: true,
  });
  const [{ subject, text, html }] = emails();
  expect(subject).not.toMatch(/\p{Cc}/u);
  expect(html).not.toContain("<b>");
  for (const part of [text, html]) expect(part).not.toMatch(/evil\.example|prize\.xyz/);
});

it("is in the language it was switched on in", async () => {
  session.language = "es-MX";
  await answer(put(true));
  expect(emails()[0].subject).toBe("Las alertas por correo están activadas");
  await notify({ userId, title: "Chainlink is above $10.00", message: "x", isPublic: true });
  expect(emails()[1].subject).toBe("Chainlink está por encima de $10.00");
  expect(emails()[1].text).toContain("Dejar de recibir estos correos");
});

it("stops with the link in it, which leaves the newsletter alone, and the other way round", async () => {
  await switchOn();
  await prisma.user.update({ where: { id: userId }, data: { newsSince: new Date() } });
  const isOn = async () => {
    const { newsSince, alertEmails } = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    return [newsSince !== null, alertEmails !== null];
  };
  session.user = null;
  const stop = (kind: "news" | "alerts") =>
    answer(
      unsubscribe(
        request(`/api/newsletter/unsubscribe?u=${encodeURIComponent(stopToken(kind, userId))}`, {})
      )
    );
  expect(await stop("alerts")).toMatchObject({ kind: "alerts" });
  expect(await isOn()).toEqual([true, false]);
  expect(await stop("news")).toMatchObject({ kind: "news" });
  expect(await isOn()).toEqual([false, false]);
});

it("sends one person only so many a day, and says which is the last", async () => {
  await switchOn();
  for (let i = 0; i < MAX_PER_DAY + 3; i++) await notify({ userId, ...ARRIVED });
  // The first of the day was the one that showed that it works.
  expect(emails()).toHaveLength(MAX_PER_DAY - 1);
  expect(emails().filter((e) => e.text.includes("last email for today"))).toHaveLength(1);
  expect(emails().at(-1)!.text).toContain("last email for today");
  expect(await prisma.notification.count({ where: { userId } })).toBe(MAX_PER_DAY + 3);
});

it("shares its number a day with the newsletter, so codes to sign in always have room", async () => {
  vi.stubEnv("NEWS_PER_DAY", "3");
  await switchOn();
  await notify({ userId, ...ARRIVED });
  await prisma.user.createMany({
    data: [1, 2].map((n) => ({ email: `r${n}@example.com`, newsSince: new Date(0) })),
  });
  await prisma.newsletter.create({ data: { subject: "News", body: "Hello" } });
  expect(await sendDueNews()).toBe(1);
  await notify({ userId, ...ARRIVED });
  expect(emails()).toHaveLength(2);
  expect(await prisma.notification.count({ where: { userId } })).toBe(2);
});

it("never stops an alert when the email service is down, and doesn't switch on then", async () => {
  await switchOn();
  fake.state.emailDown = true;
  await notify({ userId, ...ARRIVED });
  expect(await prisma.notification.count({ where: { userId } })).toBe(1);
  await answer(put(false));
  await answer(put(true), 502);
  expect(await answer(settings())).toMatchObject({ alertEmails: false });
});

it("needs an address of their own, and ends when that is taken away", async () => {
  await switchOn();
  await answer(DELETE(request("/api/account/ways", { kind: "email" }, "DELETE")));
  await notify({ userId, ...ARRIVED });
  expect(emails()).toHaveLength(0);
  await answer(put(true), 400);
  await prisma.user.update({ where: { id: userId }, data: { isDemo: true } });
  session.user = { id: userId, address: WALLET, email: null, isDemo: true };
  await answer(put(true), 403);
});
