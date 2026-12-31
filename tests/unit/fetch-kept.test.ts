import { afterEach, expect, test, vi } from "vitest";
import { fetchKept } from "@/lib/fetch-kept";

const answer = (text: string, secondsAgo: number, status = 200) =>
  new Response(text, {
    status,
    headers: { date: new Date(Date.now() - secondsAgo * 1000).toUTCString() },
  });

/** The answers the pretend service gives, one after the other. */
const answers = (...list: Array<Response | Error>) => {
  const asked = vi.fn(async () => {
    const next = list.shift()!;
    if (next instanceof Error) throw next;
    return next;
  });
  vi.stubGlobal("fetch", asked);
  return asked;
};
afterEach(() => vi.unstubAllGlobals());

const read = async () => (await fetchKept("https://example.com/", 60, {})).text();

test("a recent answer is used as it is", async () => {
  const asked = answers(answer("now", 90));
  expect(await read()).toBe("now");
  expect(asked).toHaveBeenCalledTimes(1);
});

test("yesterday's answer is never handed out when a new one can be had", async () => {
  const asked = answers(answer("yesterday", 86_400), answer("now", 0));
  expect(await read()).toBe("now");
  const [, options] = asked.mock.calls[1] as unknown as [string, RequestInit];
  expect(options.headers).toHaveProperty("X-Turn");
});

test("an old answer is better than none", async () => {
  answers(answer("old", 900), new Error("out of reach"));
  expect(await read()).toBe("old");
  answers(answer("old", 900), answer("busy", 0, 429));
  expect(await read()).toBe("old");
});

test("an answer that doesn't say how old it is counts as new", async () => {
  const asked = answers(new Response("now"));
  expect(await read()).toBe("now");
  expect(asked).toHaveBeenCalledTimes(1);
});
