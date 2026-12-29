/** Next.js runs this once when a server starts, before it answers anyone. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { lockStored } = await import("@/lib/lock-stored");
  await lockStored("first");
}
