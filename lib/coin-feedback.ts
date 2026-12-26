"use client";

import { useSyncExternalStore } from "react";

// How coins are announced on this device: a phone and a computer can differ.
export interface CoinSettings {
  sound: boolean;
  /** From 0 to 1. */
  volume: number;
  vibration: boolean;
}

/** From this total up, coins that arrive get the longer sound. Change it here. */
export const BIG_ARRIVAL_USD = 100;

export type CoinSize = "few" | "many";

/** Which sound fits: several coins that arrive together count as one amount. */
export function coinSize(arrivals: Array<{ valueUsd: number | null }>): CoinSize {
  const total = arrivals.reduce((sum, a) => sum + (a.valueUsd ?? 0), 0);
  return total >= BIG_ARRIVAL_USD ? "many" : "few";
}

const KEY = "nexus:coins";
const PLAYED_KEY = "nexus:coins-played";
const DEFAULTS: CoinSettings = { sound: true, volume: 0.6, vibration: true };
const VIBRATION = [35, 45, 25, 35, 20];

const listeners = new Set<() => void>();
let current: CoinSettings | null = null;

function read(): CoinSettings {
  if (!current) {
    try {
      const { sound, volume, vibration } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      current = {
        sound: typeof sound === "boolean" ? sound : DEFAULTS.sound,
        volume: volume >= 0 && volume <= 1 ? volume : DEFAULTS.volume,
        vibration: typeof vibration === "boolean" ? vibration : DEFAULTS.vibration,
      };
    } catch {
      current = DEFAULTS;
    }
  }
  return current;
}

export function saveCoinSettings(change: Partial<CoinSettings>) {
  current = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage can be off. The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  // A change made in another tab counts here too.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCoinSettings = () => useSyncExternalStore(subscribe, read, () => DEFAULTS);

/**
 * Android's Chrome and Samsung Internet can vibrate. Computers with Chrome have the same function
 * but nothing that moves, and iPhones and Firefox don't have it at all.
 */
export const canVibrate = () =>
  typeof navigator.vibrate === "function" && matchMedia("(pointer: coarse)").matches;

let audio: AudioContext | null = null;
const sounds = new Map<CoinSize, Promise<AudioBuffer | null>>();

/** Both sounds are real coins. docs/coin-sounds.md says where they come from. */
function load(context: AudioContext, size: CoinSize): Promise<AudioBuffer | null> {
  let sound = sounds.get(size);
  if (!sound) {
    sound = fetch(`/sounds/coins-${size}.mp3`)
      .then(async (answer) => {
        if (!answer.ok) throw new Error(`Status ${answer.status}`);
        return context.decodeAudioData(await answer.arrayBuffer());
      })
      .catch(() => {
        // Try again next time. What arrived is on screen as well.
        sounds.delete(size);
        return null;
      });
    sounds.set(size, sound);
  }
  return sound;
}

/** Browsers only allow sound once someone has pressed something. Call this from that press. */
export function unlockSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") void audio.resume().catch(() => undefined);
    if (read().sound) {
      // Have both ready, so that the sound comes together with the message.
      void load(audio, "few");
      void load(audio, "many");
    }
  } catch {
    // No sound on this device. What arrived is always on screen as well.
  }
}

async function playSound(size: CoinSize, volume: number) {
  if (!audio) return;
  const buffer = await load(audio, size);
  if (!buffer || audio.state !== "running") return;
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  // Ears hear loudness in ratios, so half the slider is a good deal less than half the wave.
  gain.gain.value = volume ** 2;
  source.connect(gain).connect(audio.destination);
  source.start();
}

export function playCoins(size: CoinSize) {
  const { sound, volume, vibration } = read();
  if (sound && volume > 0) void playSound(size, volume);
  if (vibration && canVibrate()) navigator.vibrate(VIBRATION);
}

/** Play once for one arrival, however many tabs noticed it. The tab in front goes first. */
export async function playCoinsOnce(arrivalId: string, size: CoinSize) {
  // A tab nobody has pressed anything in yet can't play, so it leaves the turn to another.
  if (audio?.state !== "running" && !canVibrate()) return;
  if (document.hidden) await new Promise((resolve) => setTimeout(resolve, 1500));
  const claim = () => {
    try {
      if (localStorage.getItem(PLAYED_KEY) === arrivalId) return false;
      localStorage.setItem(PLAYED_KEY, arrivalId);
    } catch {
      // Without storage, tabs can't know of each other.
    }
    return true;
  };
  const isMine = navigator.locks ? await navigator.locks.request(PLAYED_KEY, claim) : claim();
  if (isMine) playCoins(size);
}
