import { clean, describeError } from "@/lib/describe-error";
import { recordProblem } from "@/lib/problems";

/** Write an error to the server's log, and count it for the owner. */
export function logError(what: string, err: unknown): void {
  const where = err instanceof Error ? err.stack?.match(/^\s+at .+$/m)?.[0].trim() : undefined;
  const detail = describeError(err);
  console.error(what, detail, ...(where ? [clean(where)] : []));
  recordProblem(what, detail);
}
