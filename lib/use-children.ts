import { useSyncExternalStore } from "react";
import { type Child, readChildren } from "@/lib/children";

/** Only in the browser: Folioheron keeps no names, and a child's is nobody else's business. */
const KEY = "nexus-children";
const NONE: Child[] = [];
const listeners = new Set<() => void>();
/** Undefined until it was looked up. */
let current: Child[] | undefined;

function subscribe(listener: () => void) {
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

function read(): Child[] {
  if (current === undefined) {
    try {
      current = readChildren(localStorage.getItem(KEY));
    } catch {
      current = NONE;
    }
  }
  return current;
}

function write(children: Child[]) {
  current = children;
  try {
    if (children.length > 0) localStorage.setItem(KEY, JSON.stringify(children));
    else localStorage.removeItem(KEY);
  } catch {
    // It still holds until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The children someone sets coins aside for, and how to change that. */
export const useChildren = () =>
  [useSyncExternalStore(subscribe, read, () => NONE), write] as const;
