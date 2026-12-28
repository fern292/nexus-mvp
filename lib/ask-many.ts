import { alchemyUrl } from "@/lib/chain";
import { inParallel } from "@/lib/in-parallel";
import type { Network } from "@/lib/networks";

const BATCH = 25;

/**
 * Many questions to one network, several in each request. What is refused for being too much at
 * once is asked again. When time is up, there are answers to the first ones, without a gap.
 */
export async function askMany<T>(
  network: Network,
  method: string,
  params: unknown[][],
  until: number
): Promise<{ answers: T[]; error?: Error }> {
  const answers = new Map<number, T>();
  const starts = Array.from({ length: Math.ceil(params.length / BATCH) }, (_, i) => i * BATCH);
  const { count, error } = await inParallel(starts, 2, until, async (start) => {
    const ids = params.slice(start, start + BATCH).map((_, i) => start + i);
    for (;;) {
      const left = ids.filter((id) => !answers.has(id));
      const res = await fetch(alchemyUrl(network)!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          left.map((id) => ({ jsonrpc: "2.0", id, method, params: params[id] }))
        ),
        cache: "no-store",
        signal: AbortSignal.timeout(Math.max(1, Math.min(15_000, until - Date.now()))),
      });
      if (!res.ok && res.status !== 429) throw new Error(`Alchemy answered HTTP ${res.status}`);
      const said = (await res.json().catch(() => null)) as unknown;
      for (const { id, result } of Array.isArray(said) ? said : []) {
        if (result !== undefined) answers.set(id, result as T);
      }
      if (ids.every((id) => answers.has(id))) return;
      if (Date.now() + 1_500 > until) throw new Error(`Alchemy didn't answer every ${method}`);
      await new Promise((done) => setTimeout(done, 1_500));
    }
  });
  const whole = Math.min(count * BATCH, params.length);
  return { answers: Array.from({ length: whole }, (_, i) => answers.get(i)!), error };
}
