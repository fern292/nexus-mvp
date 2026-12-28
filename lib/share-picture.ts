import { looks } from "@/lib/theme";

/** Everything a picture says. There is no place in it for an amount or an address. */
export interface PictureWords {
  title: string;
  /** As in "+42.30%". */
  percent: string;
  isUp: boolean;
  /** Such as "since I bought them". */
  when: string;
  best: Array<{ symbol: string; percent: string }>;
  bestTitle: string;
  date: string;
  /** Said on pictures of the demo, so that nobody takes it for real. */
  example: string | null;
}

export const PICTURE_SIZE = 1080;
const EDGE = 96;

/** Draws the picture. It is made in the browser, and nothing about it is sent anywhere. */
export function drawPicture(canvas: HTMLCanvasElement, words: PictureWords, font: string) {
  const { grounds, inks, others } = looks.dark;
  canvas.width = canvas.height = PICTURE_SIZE;
  const c = canvas.getContext("2d")!;
  c.fillStyle = grounds.ground;
  c.fillRect(0, 0, PICTURE_SIZE, PICTURE_SIZE);
  const glow = c.createRadialGradient(760, 0, 0, 760, 0, 900);
  glow.addColorStop(0, others.glow);
  glow.addColorStop(1, `${grounds.ground}00`);
  c.fillStyle = glow;
  c.fillRect(0, 0, PICTURE_SIZE, PICTURE_SIZE);

  /** Text that gets smaller where it would run over the edge. */
  const write = (text: string, y: number, size: number, color: string, weight = 400, x = EDGE) => {
    const room = PICTURE_SIZE - EDGE - x;
    c.font = `${weight} ${size}px ${font}`;
    const wide = c.measureText(text).width;
    if (wide > room) c.font = `${weight} ${Math.floor((size * room) / wide)}px ${font}`;
    c.fillStyle = color;
    c.fillText(text, x, y);
  };

  // The mark of app/icon.svg, at twice its size.
  c.save();
  c.translate(EDGE - 20, 84);
  c.scale(2, 2);
  c.strokeStyle = inks.ink;
  c.lineWidth = 4.2;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D("M6.5 39.5 15 31l6 4.5c5-4 7.5-8 6-12.5C25.6 19 25.5 15.5 28.5 13.5"));
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  };
  dot(29.3, 12.8, 4.3, inks.ink);
  dot(6.5, 39.5, 3.4, inks.accent);
  c.fill(new Path2D("M31 8.9 44.5 14.3 31.5 16.5Z"));
  c.strokeStyle = inks.accent;
  c.lineWidth = 2.2;
  c.stroke(new Path2D("M26.5 10C23 8 19.5 7.9 16 9.4"));
  c.restore();
  write("Folioheron", 148, 48, inks.ink, 600, EDGE + 76);

  const hasBest = words.best.length > 0;
  const top = hasBest ? 340 : 450;
  write(words.title, top, 52, inks.soft);
  const color = words.isUp ? inks.gain : inks.loss;
  c.fillStyle = color;
  c.beginPath();
  // An arrow as well, as not everyone can tell the colors apart.
  const [tip, base] = words.isUp ? [top + 70, top + 150] : [top + 150, top + 70];
  c.moveTo(EDGE + 48, tip);
  c.lineTo(EDGE + 96, base);
  c.lineTo(EDGE, base);
  c.fill();
  write(words.percent, top + 178, 176, color, 600, EDGE + 130);
  write(words.when, top + 260, 52, inks.soft);

  if (hasBest) {
    c.fillStyle = others.line;
    c.fillRect(EDGE, top + 318, PICTURE_SIZE - 2 * EDGE, 2);
    write(words.bestTitle, top + 380, 38, inks.mute);
    words.best.forEach(({ symbol, percent }, i) => {
      const x = EDGE + i * 300;
      write(symbol, top + 446, 48, inks.ink, 600, x);
      write(percent, top + 500, 40, inks.gain, 500, x);
    });
  }
  write(words.date, PICTURE_SIZE - EDGE, 36, inks.mute);
  if (words.example) {
    c.textAlign = "right";
    c.font = `500 36px ${font}`;
    c.fillStyle = inks.warn;
    c.fillText(words.example, PICTURE_SIZE - EDGE, PICTURE_SIZE - EDGE);
    c.textAlign = "left";
  }
}

interface Coin {
  symbol: string | null;
  valueUsd: number | null;
  change24h: number | null;
  gain: { gainPercent: number | null } | null;
}

/** The coins that rose the most, by symbol. What fell isn't anyone's best. */
export function pickBest(coins: Coin[], by: "bought" | "day") {
  return coins
    .flatMap(({ symbol, valueUsd, change24h, gain }) => {
      const percent = by === "day" ? change24h : (gain?.gainPercent ?? null);
      return symbol && valueUsd && percent !== null && percent > 0
        ? [{ symbol: symbol.slice(0, 10), percent }]
        : [];
    })
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 3);
}
