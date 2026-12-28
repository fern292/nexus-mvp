"use client";

/** What Chrome and Edge hand over when a site can be installed. It isn't in the standard. */
interface InstallPrompt extends Event {
  prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** How someone gets Folioheron on their home screen or among their programs, where they are now. */
export type InstallWay =
  /** This already is the installed one. */
  | "installed"
  /** It was installed from this page a moment ago. */
  | "done"
  /** The browser can do it at the press of a button. */
  | "button"
  | "iphone"
  | "android"
  /** Inside a wallet's app, which can't put a page on the home screen. */
  | "wallet-app"
  | "mac-safari"
  | "computer";

let offered: InstallPrompt | null = null;
let isDone = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

// The browser says it once, soon after a page opens, so this listens from the start.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Without this, a phone shows a bar of its own at a moment nobody asked for it.
    event.preventDefault();
    offered = event as InstallPrompt;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    offered = null;
    isDone = true;
    changed();
  });
}

export function subscribeToInstall(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export interface Surroundings {
  userAgent: string;
  touchPoints: number;
  isStandalone: boolean;
  hasWallet: boolean;
  isOffered: boolean;
  isDone: boolean;
}

export function installWay(s: Surroundings): InstallWay {
  if (s.isStandalone) return "installed";
  if (s.isDone) return "done";
  if (s.isOffered) return "button";
  // iPads say they are a Mac, but no Mac has a touch screen.
  const isApplePhone =
    /iPhone|iPad/.test(s.userAgent) || (/Macintosh/.test(s.userAgent) && s.touchPoints > 1);
  const isAndroid = /Android/.test(s.userAgent);
  if ((isApplePhone || isAndroid) && s.hasWallet) return "wallet-app";
  if (isApplePhone) return "iphone";
  if (isAndroid) return "android";
  const isSafari = /Macintosh.*Version\/[\d.]+ Safari/.test(s.userAgent);
  return isSafari ? "mac-safari" : "computer";
}

export const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  // An iPhone's own way of saying it.
  (navigator as { standalone?: boolean }).standalone === true;

export const currentInstallWay = () =>
  installWay({
    userAgent: navigator.userAgent,
    touchPoints: navigator.maxTouchPoints,
    isStandalone: isInstalled(),
    hasWallet: "ethereum" in window,
    isOffered: offered !== null,
    isDone,
  });

/** Has to follow a press. A browser lets each offer be used once. */
export async function install(): Promise<void> {
  const prompt = offered;
  if (!prompt) return;
  offered = null;
  await prompt.prompt();
  changed();
}

/** The installed Folioheron has no browser around it, so it says itself when there is no internet. */
export function prepareForOffline() {
  if (!isInstalled() || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js").catch((err) => console.error("[install]", err));
}
