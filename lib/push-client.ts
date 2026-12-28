"use client";

import { api } from "@/lib/client-api";
import type { Language } from "@/lib/language";

export type PushState =
  | "on"
  | "off"
  /** Refused in the browser, and only allowed again in its own settings. */
  | "blocked"
  /** An iPhone or iPad, where only a site on the home screen can do this. */
  | "needs-home-screen"
  | "impossible";

export interface PushInfo {
  publicKey: string;
  devices: string[];
  /** The devices whose notifications say how much someone has. */
  showingAmounts: string[];
}

const isSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** What this browser is subscribed to. Null when it isn't. */
async function currentSubscription(): Promise<PushSubscription | null> {
  if (!isSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

async function mark(endpoint: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Whether notifications on this device say how much someone has. */
export async function readShowsAmounts({ showingAmounts }: PushInfo): Promise<boolean> {
  const subscription = await currentSubscription();
  return !!subscription && showingAmounts.includes(await mark(subscription.endpoint));
}

export async function chooseShowsAmounts(showsAmounts: boolean): Promise<void> {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await api("/api/push", "PATCH", { endpoint: subscription.endpoint, showsAmounts });
}

export async function readPushState({ devices }: PushInfo): Promise<PushState> {
  if (!isSupported()) {
    // iPads say they are a Mac, but no Mac has a touch screen.
    const isApple =
      /iPhone|iPad/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    return isApple ? "needs-home-screen" : "impossible";
  }
  if (Notification.permission === "denied") return "blocked";
  const subscription = await currentSubscription();
  return subscription && devices.includes(await mark(subscription.endpoint)) ? "on" : "off";
}

/** Asks the browser for permission, so it has to follow a press. */
export async function switchPushOn({ publicKey }: PushInfo): Promise<void> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Your browser didn't allow notifications, so nothing was switched on.");
  }
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  // One from before can belong to an older key, and then it would never work.
  await (await registration.pushManager.getSubscription())?.unsubscribe();
  const subscription = await registration.pushManager
    .subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
    .catch((err) => {
      console.error("[push]", err);
      throw new Error("Your browser can't reach its notification service.");
    });
  try {
    await api("/api/push", "POST", subscription.toJSON());
  } catch (err) {
    await subscription.unsubscribe();
    throw err;
  }
}

export async function switchPushOff(): Promise<void> {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await api("/api/push", "DELETE", { endpoint: subscription.endpoint });
  await subscription.unsubscribe();
}

/** Notifications on this device come in the new language too, if there are any. */
export async function tellLanguage(language: Language): Promise<void> {
  try {
    const subscription = await currentSubscription();
    if (subscription) {
      await api("/api/push", "PATCH", { endpoint: subscription.endpoint, language });
    }
  } catch (err) {
    console.error("[push]", err);
  }
}

/** Before signing out, so the next one to use this device doesn't get someone else's alerts. */
export async function forgetThisDevice(): Promise<void> {
  try {
    const subscription = await currentSubscription();
    if (!subscription) return;
    await subscription.unsubscribe();
    await fetch("/api/push", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  } catch (err) {
    console.error("[push]", err);
  }
}
