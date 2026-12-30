import { beforeEach, expect, it, vi } from "vitest";
import { GET as readMarket } from "@/app/api/market/route";
import { GET as listAlerts, POST as createAlert } from "@/app/api/alerts/route";
import { makeBackup, readBackup } from "@/lib/backup";
import { es } from "@/lib/es";
import { evaluateFee } from "@/lib/fee-alerts";
import { translateSentence } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { checkEveryAlert } from "@/lib/total-alerts";
import { answer, request } from "../support/http";
import { createUser, fake, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
const make = (threshold: string, contract = "native", status = 201) =>
  answer(createAlert(request("/", { type: "FEE_BELOW", contract, threshold })), status);
const told = () => prisma.notification.findMany({ orderBy: { createdAt: "asc" } });

beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  await answer(readMarket(request("/api/market")));
});

it("tells once when sending is as cheap as someone waits for", async () => {
  // Sending costs 0.000021 ETH at $1,600, and 0.00000564 BTC at $49,300.
  await make("0.02");
  await checkEveryAlert(user.id);
  expect(await told()).toEqual([]);
  const { data } = (await answer(listAlerts())) as unknown as {
    data: Array<{ name: string; priceUsd: number }>;
  };
  expect(data[0]).toMatchObject({ name: "Ethereum", priceUsd: expect.closeTo(0.0336, 6) });

  await make("0.3", "coingecko:bitcoin");
  await Promise.all([checkEveryAlert(), checkEveryAlert()]);
  await checkEveryAlert();
  const [notice, ...more] = await told();
  expect(more).toEqual([]);
  expect(notice.title).toBe("Sending on Bitcoin is cheap now");
  expect(notice.message).toMatch(
    /costs about \$0\.2[78]\d*\. Your alert was set for \$0\.30 or less\.$/
  );
  expect(translateSentence(es, notice.title)).toBe("Enviar en Bitcoin está barato ahora");
  expect(translateSentence(es, notice.message)).toMatch(/^Una transacción sencilla en Bitcoin/);
});

it("waits half a day, and for a fee that is clearly higher, before it tells again", () => {
  const at = (usd: number | null, hoursAgo: number | null) =>
    evaluateFee(
      {
        name: "Bitcoin",
        threshold: 1,
        currency: { code: "USD", perUsd: 1 },
        triggeredAt: hoursAgo === null ? null : new Date(Date.now() - hoursAgo * 3_600_000),
      },
      usd
    );
  expect(at(1, null).met).toBe(true);
  expect(at(1.1, 20)).toEqual({ met: false, isNear: true });
  expect(at(3, 2)).toEqual({ met: false, isNear: true });
  expect(at(3, 20)).toEqual({ met: false, isNear: false });
  expect(at(null, null).met).toBeNull();
});

it("goes by the currency someone picked", () => {
  const alert = { name: "Bitcoin", threshold: 1, triggeredAt: null };
  expect(evaluateFee({ ...alert, currency: { code: "EUR", perUsd: 0.5 } }, 1.5).met).toBe(true);
  expect(evaluateFee({ ...alert, currency: null }, 0.1).met).toBeNull();
});

it("only knows the two networks, and needs an amount", async () => {
  expect((await make("1", "coingecko:solana", 400)).error).toBe("Pick a network");
  expect((await make("", "native", 400)).error).toBe("Enter an amount");
});

it("says nothing when the fee can't be read, and comes back from a backup", async () => {
  fake.state.unreachable.add("bitcoin");
  await make("5", "coingecko:bitcoin");
  expect(await checkEveryAlert(user.id)).toMatchObject({ checked: 1, unknown: 1, triggered: [] });
  const own = { id: user.id, address: "", isDemo: false } as Parameters<typeof makeBackup>[0];
  const backup = JSON.parse(JSON.stringify(await makeBackup(own)));
  expect(readBackup(backup, own).alerts).toMatchObject([
    { type: "FEE_BELOW", contract: "coingecko:bitcoin", name: "Bitcoin", threshold: "5" },
  ]);
});
