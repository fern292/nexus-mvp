import { useSyncExternalStore } from "react";
import { readMethod, type TaxMethod } from "@/lib/tax-report";

const KEY = "nexus-tax-method";
const listeners = new Set<() => void>();
/** For browsers that keep nothing. */
let current: TaxMethod | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function read(): TaxMethod {
  if (current === null) {
    try {
      current = readMethod(localStorage.getItem(KEY));
    } catch {
      current = "first";
    }
  }
  return current;
}

function choose(method: TaxMethod) {
  current = method;
  try {
    localStorage.setItem(KEY, method);
  } catch {
    // It still holds until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** How someone's country counts the cost of what was sold, kept on this device. */
export const useTaxMethod = () =>
  [useSyncExternalStore(subscribe, read, () => "first" as const), choose] as const;
