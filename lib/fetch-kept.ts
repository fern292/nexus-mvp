/**
 * Fetches something and keeps the answer for a while, shared by everyone who asks the same.
 *
 * Next hands out an answer that is too old once more while it gets a new one. When nobody asked for
 * a day, that is yesterday's. An answer more than twice as old as allowed is therefore asked for
 * again right away. Is the service out of reach just then, the old answer is better than none.
 */
export async function fetchKept(
  url: string,
  seconds: number,
  headers: Record<string, string>,
  timeoutMs = 8_000
): Promise<Response> {
  const ask = (extra: Record<string, string> = {}) =>
    fetch(url, {
      headers: { ...headers, ...extra },
      next: { revalidate: seconds },
      signal: AbortSignal.timeout(timeoutMs),
    });
  const kept = await ask();
  const sent = Date.parse(kept.headers.get("date") ?? "");
  if (!(Date.now() - sent > 2 * seconds * 1000)) return kept;
  // Answers are kept by address and headers, so this one is new, and shared for as long as allowed.
  const turn = Math.floor(Date.now() / 1000 / seconds);
  const fresh = await ask({ "X-Turn": String(turn) }).catch(() => null);
  return fresh?.ok ? fresh : kept;
}
