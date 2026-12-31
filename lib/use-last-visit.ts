import { useEffect, useSyncExternalStore } from "react";
import { isInUse } from "@/lib/in-use";
import { noteVisit, readVisit, type Visit } from "@/lib/last-visit";

/** Only in the browser. When someone looks at their coins is nobody else's business. */
const KEY = "nexus:last-visit";
const NOTE_EVERY_MS = 60_000;
const listeners = new Set<() => void>();
let current: Visit | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function write(visit: Visit) {
  current = visit;
  try {
    localStorage.setItem(KEY, JSON.stringify(visit));
  } catch {
    // Storage can be off. Every visit is then the first.
  }
  listeners.forEach((listener) => listener());
}

function note(who: string) {
  let known = current;
  try {
    // Another tab may have been used since.
    known = readVisit(localStorage.getItem(KEY)) ?? current;
  } catch {
    // Then only this page knows.
  }
  write(noteVisit(known, who, Date.now()));
}

/** Remember when someone was here, for as long as they are. */
export function useNoteVisit(who: string | undefined) {
  useEffect(() => {
    if (!who) return;
    note(who);
    const timer = setInterval(() => {
      if (isInUse()) note(who);
    }, NOTE_EVERY_MS);
    return () => clearInterval(timer);
  }, [who]);
}

/** When the visit before this one ended, and how to put its news away. */
export const useLastVisit = (who: string | undefined) => ({
  since: useSyncExternalStore(
    subscribe,
    () => (current && current.who === who ? current.since : null),
    () => null
  ),
  putAway: () => {
    if (current) write({ ...current, since: null });
  },
});
