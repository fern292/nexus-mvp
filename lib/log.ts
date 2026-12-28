/**
 * What went wrong, without who it happened to. Errors quote what they were working on, such as a
 * wallet's address, and the address of a service can have its key in it.
 */
export function describeError(err: unknown): string {
  if (!(err instanceof Error)) return clean(String(err));
  const lines = err.message.split("\n").filter((line) => line.trim());
  // The database's errors repeat the whole question first, and end with what was wrong.
  const message = (err.name.startsWith("PrismaClient") ? lines.at(-1) : lines[0]) ?? "";
  // "fetch failed" keeps the reason inside.
  const { code: ownCode, cause } = err as { code?: unknown; cause?: { code?: unknown } };
  const reason = ownCode ?? cause?.code;
  const code = typeof reason === "string" ? ` ${reason}` : "";
  return clean(`${err.name}${code}: ${message}`);
}

function clean(text: string): string {
  return text
    .replace(/(https?|wss?|postgres(?:ql)?):\/\/[^\s"'`)]+/gi, (url) => {
      const host = URL.canParse(url) ? new URL(url).hostname : "";
      return `<${host || "address"}>`;
    })
    .replace(/0x[\da-f]{40,}/gi, "<0x>")
    .replace(/[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}/gi, "<email>")
    .slice(0, 300);
}

/** Write an error to the server's log. */
export function logError(what: string, err: unknown): void {
  const where = err instanceof Error ? err.stack?.match(/^\s+at .+$/m)?.[0].trim() : undefined;
  console.error(what, describeError(err), ...(where ? [clean(where)] : []));
}
