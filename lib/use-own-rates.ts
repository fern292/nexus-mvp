import { useSyncExternalStore } from "react";
import { type OwnRates, readOwnRates } from "@/lib/set-aside";

/** Only in the browser, as a tax rate says what someone earns. */
const KEY = "nexus-tax-rates";
const NONE: OwnRates = {};
const listeners = new Set<() => void>();
/** For browsers that keep nothing. */
let current: OwnRates | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function read(): OwnRates {
  if (current === null) {
    try {
      current = readOwnRates(localStorage.getItem(KEY));
    } catch {
      current = NONE;
    }
  }
  return current;
}

function write(rates: OwnRates) {
  current = rates;
  try {
    localStorage.setItem(KEY, JSON.stringify(rates));
  } catch {
    // They still hold until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The tax rates someone typed for each country, and how to change them. */
export const useOwnRates = () =>
  [useSyncExternalStore(subscribe, read, () => NONE), write] as const;
