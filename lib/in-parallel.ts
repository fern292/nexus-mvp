/**
 * Do something for each, a few at a time and in order, until time is up or something fails. Says
 * how many of the first ones are done, without a gap, and what went wrong.
 */
export async function inParallel<T>(
  items: T[],
  atOnce: number,
  until: number,
  work: (item: T, i: number) => Promise<void>
): Promise<{ count: number; error?: Error }> {
  const done = items.map(() => false);
  let next = 0;
  let error: Error | undefined;
  const worker = async () => {
    while (next < items.length && Date.now() < until) {
      const i = next++;
      try {
        await work(items[i], i);
        done[i] = true;
      } catch (err) {
        error ??= err as Error;
        next = items.length;
      }
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  const gap = done.indexOf(false);
  return { count: gap === -1 ? items.length : gap, error };
}
