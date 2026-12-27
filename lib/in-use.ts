/** After this long without a touch, a page that is still in view counts as left open. */
export const IDLE_AFTER_MS = 10 * 60_000;

const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"] as const;
let lastUsed = Date.now();

/** Whether someone is at this page: it is in view, and was touched not long ago. */
export const isInUse = () =>
  // The server prepares pages as well, and has no window to look at.
  typeof document !== "undefined" && !document.hidden && Date.now() - lastUsed < IDLE_AFTER_MS;

/**
 * How long to wait before loading something again. Every request keeps the server and its database
 * awake, so a page nobody is looking at only asks as often as `leftOpen` says, or not at all.
 */
export const every = (inUse: number, leftOpen: number | false = false) => {
  return () => (isInUse() ? inUse : leftOpen);
};

/** Keep track of use, and call `onReturn` when someone is back at a page that was left open. */
export function watchUse(onReturn: () => void): () => void {
  const note = () => {
    if (document.hidden) return;
    const wasInUse = isInUse();
    lastUsed = Date.now();
    if (!wasInUse) onReturn();
  };
  note();
  EVENTS.forEach((name) => window.addEventListener(name, note, { passive: true }));
  document.addEventListener("visibilitychange", note);
  return () => {
    EVENTS.forEach((name) => window.removeEventListener(name, note));
    document.removeEventListener("visibilitychange", note);
  };
}
