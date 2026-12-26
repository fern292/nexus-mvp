/**
 * The sound of coins dropping onto a pile, computed here from sine waves and a little noise. It is
 * no recording, so there is no license to keep and no file to load.
 */

const SECONDS = 1.45;
/** How a small metal disc rings: not at whole multiples of one note, as a string would. */
const PARTIALS = [
  // The dull knock of the pile under it.
  { ratio: 0.31, level: 0.4 },
  { ratio: 1, level: 1 },
  { ratio: 1.52, level: 0.7 },
  { ratio: 2.13, level: 0.55 },
  { ratio: 2.86, level: 0.35 },
  { ratio: 3.71, level: 0.2 },
];

/** The same numbers every time, so the sound never changes between plays. */
function randomNumbers(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function coinSound(sampleRate: number): Float32Array<ArrayBuffer> {
  const random = randomNumbers(11);
  const between = (low: number, high: number) => low + (high - low) * random();
  const samples = new Float32Array(Math.round(SECONDS * sampleRate));

  /** One coin hitting the others: a click, then a short ring that the pile soon mutes. */
  const hit = (at: number, level: number, pitch: number, ring: number) => {
    const start = Math.round(at * sampleRate);
    for (const { ratio, level: share } of PARTIALS) {
      const frequency = pitch * ratio * between(0.99, 1.01);
      if (frequency > sampleRate * 0.45) continue;
      const decay = (ratio < 1 ? 0.012 : ring / ratio ** 0.7) * sampleRate;
      const step = (2 * Math.PI * frequency) / sampleRate;
      const phase = between(0, 2 * Math.PI);
      const attack = 0.0006 * sampleRate;
      const end = Math.min(samples.length, start + Math.round(decay * 7));
      for (let i = start; i < end; i++) {
        const t = i - start;
        const envelope = Math.min(1, t / attack) * Math.exp(-t / decay);
        samples[i] += level * share * envelope * Math.sin(step * t + phase);
      }
    }
    const click = Math.round(0.004 * sampleRate);
    let last = 0;
    for (let i = start; i < Math.min(samples.length, start + click); i++) {
      const noise = between(-1, 1);
      samples[i] += level * 0.5 * (noise - last) * (1 - (i - start) / click);
      last = noise;
    }
  };

  // A handful falls fast, then the last few land one by one and settle.
  let at = 0.01;
  for (let coin = 0; coin < 17; coin++) {
    const level = between(0.45, 1) * (coin < 12 ? 1 : 0.7);
    const pitch = between(2500, 4700);
    hit(at, level, pitch, between(0.03, 0.075));
    // Each bounces once, quieter, a little higher and with less ring.
    hit(at + between(0.045, 0.1), level * 0.35, pitch * between(1.01, 1.06), 0.022);
    at += coin < 12 ? between(0.025, 0.075) : between(0.08, 0.17);
  }

  const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
  const fade = 0.15 * sampleRate;
  return samples.map(
    (sample, i) => (sample / peak) * 0.9 * Math.min(1, (samples.length - 1 - i) / fade)
  );
}
