import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { every, IDLE_AFTER_MS, watchUse } from "@/lib/in-use";

const page = Object.assign(new EventTarget(), { hidden: false });
const view = (hidden: boolean) => {
  page.hidden = hidden;
  page.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("asks less often when nobody is looking, and catches up when someone is back", () => {
  const onReturn = vi.fn();
  const stop = watchUse(onReturn);
  onReturn.mockClear();
  expect([every(1)(), every(1, 5)()]).toEqual([1, 1]);

  view(true);
  expect([every(1)(), every(1, 5)()]).toEqual([false, 5]);
  view(false);
  expect(every(1)()).toBe(1);

  vi.advanceTimersByTime(IDLE_AFTER_MS - 1);
  window.dispatchEvent(new Event("keydown"));
  expect(onReturn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(IDLE_AFTER_MS);
  expect(every(1)()).toBe(false);
  window.dispatchEvent(new Event("pointermove"));
  expect(onReturn).toHaveBeenCalledOnce();
  expect(every(1)()).toBe(1);

  stop();
  vi.advanceTimersByTime(IDLE_AFTER_MS);
  window.dispatchEvent(new Event("keydown"));
  expect(every(1)()).toBe(false);
});

it("doesn't mind being asked on the server", () => {
  vi.stubGlobal("document", undefined);
  expect(every(1)()).toBe(false);
});
