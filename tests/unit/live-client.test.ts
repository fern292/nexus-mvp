import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { hearsWallets, isLive, listen, TAB } from "@/lib/live-client";

class FakeSource {
  static all: FakeSource[] = [];
  onopen = () => {};
  onerror = () => {};
  onmessage: (event: { data: string }) => void = () => {};
  isClosed = false;
  constructor(readonly url: string) {
    FakeSource.all.push(this);
  }
  close() {
    this.isClosed = true;
  }
}
const HOUR = 60 * 60_000;
const last = () => FakeSource.all.at(-1)!;
const flush = () => vi.advanceTimersByTimeAsync(0);
let passes = 0;
const listener = {
  getPass: vi.fn(async () => ({
    url: `pass-${++passes}`,
    expiresAt: Date.now() + HOUR,
    hearsWallets: true,
  })),
  onChange: vi.fn(),
  onGap: vi.fn(),
};
let stop: () => void;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("EventSource", FakeSource);
  FakeSource.all = [];
  passes = 0;
  vi.clearAllMocks();
  stop = listen(listener);
  await flush();
});
afterEach(() => {
  stop();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("passes on what others changed, and ignores the rest", () => {
  expect(hearsWallets()).toBe(false);
  last().onopen();
  expect([isLive(), hearsWallets()]).toEqual([true, true]);
  const send = (name: string, data = "") =>
    last().onmessage({ data: JSON.stringify({ name, data }) });
  send("holdings");
  send("notifications", "another-tab");
  send("holdings", TAB);
  send("anything");
  last().onmessage({ data: "not json" });
  expect(listener.onChange.mock.calls).toEqual([["holdings"], ["notifications"]]);
  expect(listener.onGap).not.toHaveBeenCalled();
});

it("gets a new pass in time, without a gap", async () => {
  const first = last();
  first.onopen();
  await vi.advanceTimersByTimeAsync(HOUR - 60_000);
  expect(last().url).toBe("pass-2");
  expect(first.isClosed).toBe(false);
  last().onopen();
  expect(first.isClosed).toBe(true);
  expect(isLive()).toBe(true);
  expect(listener.onGap).not.toHaveBeenCalled();
});

it("connects again with a new pass, and waits longer each time", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  last().onopen();
  last().onerror();
  expect([isLive(), hearsWallets()]).toEqual([false, false]);
  expect(listener.onGap).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(2_000);
  expect(last().url).toBe("pass-2");
  last().onerror();
  await vi.advanceTimersByTimeAsync(3_999);
  expect(FakeSource.all).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(FakeSource.all).toHaveLength(3);
  last().onopen();
  expect(listener.onGap).toHaveBeenCalledTimes(2);

  listener.getPass.mockRejectedValueOnce(new Error("offline"));
  last().onerror();
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(FakeSource.all.length).toBeGreaterThan(3);
});

it("stops for good", async () => {
  last().onopen();
  stop();
  expect(last().isClosed).toBe(true);
  expect(isLive()).toBe(false);
  await vi.advanceTimersByTimeAsync(2 * HOUR);
  expect(FakeSource.all).toHaveLength(1);
});
