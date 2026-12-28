import { after } from "next/server";

/** Do something once the answer is out, and keep the server going until it is done. */
export function runAfter(work: () => Promise<unknown>): void {
  const run = () =>
    work().catch((err) => console.error("[after]", err instanceof Error ? err.message : err));
  try {
    after(run);
  } catch {
    // Outside of a request, such as in a test.
    void run();
  }
}
