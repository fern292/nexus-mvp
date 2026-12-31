import { useSyncExternalStore } from "react";
import { type Practice, readPractice } from "@/lib/practice";

/** Only in the browser. Pretend money is nobody's business, and can't get mixed up with real coins. */
const KEY = "nexus-practice";
const listeners = new Set<() => void>();
/** Undefined until it was looked up. */
let current: Practice | null | undefined;

function subscribe(listener: () => void) {
  // Another tab can trade too.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    current = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function read(): Practice | null {
  if (current === undefined) {
    try {
      current = readPractice(localStorage.getItem(KEY));
    } catch {
      current = null;
    }
  }
  return current;
}

function write(practice: Practice | null) {
  current = practice;
  try {
    if (practice) localStorage.setItem(KEY, JSON.stringify(practice));
    else localStorage.removeItem(KEY);
  } catch {
    // It still holds until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** Someone's practice portfolio, or null before their first trade, and how to change it. */
export const usePractice = () =>
  [useSyncExternalStore(subscribe, read, () => null), write] as const;
