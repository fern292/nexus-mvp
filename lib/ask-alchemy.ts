/** How long to keep asking, unless the caller has less time. */
export const PATIENCE_MS = 30_000;
const ONE_ANSWER_MS = 15_000;
const FIRST_WAIT_MS = 700;
const LONGEST_WAIT_MS = 4_000;

/**
 * Ask Alchemy, and ask again when it says that this was too much at once. It only takes so much
 * each second, and Folioheron asks about every network at the same time. Each one waits a bit
 * longer than the time before, and not all of them equally long.
 */
export async function askAlchemy(
  url: string,
  init: RequestInit = {},
  until = Date.now() + PATIENCE_MS
): Promise<Response> {
  for (let wait = FIRST_WAIT_MS; ; wait = Math.min(wait * 1.6, LONGEST_WAIT_MS)) {
    const left = Math.max(1, Math.min(ONE_ANSWER_MS, until - Date.now()));
    const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(left) });
    const pause = wait * (0.6 + Math.random() * 0.8);
    if (res.status !== 429 || Date.now() + pause >= until) return res;
    await new Promise((done) => setTimeout(done, pause));
  }
}
