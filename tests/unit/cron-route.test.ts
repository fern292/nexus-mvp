import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ run: vi.fn(), after: vi.fn() }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: mocks.after,
}));
vi.mock("@/lib/cron", async (original) => ({
  ...(await original<typeof import("@/lib/cron")>()),
  runScheduledCheck: mocks.run,
}));
import { GET } from "@/app/api/cron/alerts/route";

const RESULT = {
  walletsSynced: 1,
  walletsFailed: 0,
  alerts: { checked: 3, triggered: [], unknown: 0 },
};
const call = (password: string) =>
  GET(
    new NextRequest("https://nexus.test/api/cron/alerts", {
      headers: { authorization: `Bearer ${password}` },
    })
  );

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("CRON_SECRET", "own");
  vi.stubEnv("SCHEDULER_SECRET", "outside");
  mocks.run.mockReset();
  mocks.after.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("answers with the result to either password, and to no other", async () => {
  mocks.run.mockResolvedValue(RESULT);
  for (const password of ["own", "outside"]) {
    const res = await call(password);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ alertsChecked: 3, walletsSynced: 1 });
  }
  expect((await call("wrong")).status).toBe(401);
  expect(mocks.run).toHaveBeenCalledTimes(2);
});

it("answers in time when the run is long, and lets it finish", async () => {
  let finish: (result: typeof RESULT) => void = () => {};
  mocks.run.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const answer = call("outside");
  await vi.advanceTimersByTimeAsync(20_000);
  expect((await answer).status).toBe(202);
  const waiting = mocks.after.mock.calls[0][0]();
  finish(RESULT);
  await expect(waiting).resolves.toEqual(RESULT);
});

it("says so when the run fails", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.run.mockRejectedValue(new Error("down"));
  expect((await call("own")).status).toBe(500);
  log.mockRestore();
});
