import { useSyncExternalStore } from "react";
import { readDone } from "@/lib/safety-steps";

/** Only in the browser. A list of who still has gaps is of use to nobody but a thief. */
const KEY = "nexus-safety-steps";
const NONE: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
/** For browsers that keep nothing. */
let current: ReadonlySet<string> | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function read(): ReadonlySet<string> {
  if (current === null) {
    try {
      current = readDone(localStorage.getItem(KEY));
    } catch {
      current = NONE;
    }
  }
  return current;
}

function write(done: ReadonlySet<string>) {
  current = done;
  try {
    if (done.size > 0) localStorage.setItem(KEY, [...done].join(","));
    else localStorage.removeItem(KEY);
  } catch {
    // It still holds until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function turn(id: string) {
  const next = new Set(read());
  if (!next.delete(id)) next.add(id);
  write(next);
}

/** The steps someone ticked, and how to tick or untick one or start again. */
export const useSafetySteps = () => ({
  done: useSyncExternalStore(subscribe, read, () => NONE),
  turn,
  clear: () => write(NONE),
});
