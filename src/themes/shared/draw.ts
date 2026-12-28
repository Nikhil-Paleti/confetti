// What the drawn themes share: numbers, noise and soft light.
import type { RGB } from "./canvas";

/** A canvas in memory, measured in CSS pixels. */
export interface Surface {
  el: HTMLCanvasElement;
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
}

/** The window a theme is drawn for. */
export interface Stage {
  W: number;
  H: number;
  dark: boolean;
  /** Under 600px wide. */
  phone: boolean;
  dpr: number;
  /** Makes a canvas to draw something on once and stamp it many times. */
  canvas(w: number, h: number, scale?: number): Surface;
}

/** Makes a canvas this big in CSS pixels, with `scale` pixels to each. */
export function surface(
  el: HTMLCanvasElement,
  w: number,
  h: number,
  scale: number,
): Surface | undefined {
  el.width = Math.max(1, Math.ceil(w * scale));
  el.height = Math.max(1, Math.ceil(h * scale));
  const c = el.getContext("2d");
  c?.scale(scale, scale);
  return c ? { el, c, w, h } : undefined;
}

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) =>
  v < lo ? lo : v > hi ? hi : v;
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** 0 at `a`, 1 at `b`, and gentle at both ends. */
export const smooth = (a: number, b: number, v: number) => {
  const u = clamp((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;
export const mix = (a: RGB, b: RGB, u: number): RGB => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u),
  lerp(a[2], b[2], u),
];

/** Random numbers that are the same on every visit, so a drawing is too. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random number for each whole x and y. */
export function hash2(x: number, y: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth hills between those numbers. */
export function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const a = smooth(0, 1, x - xi);
  const b = smooth(0, 1, y - yi);
  return lerp(
    lerp(hash2(xi, yi), hash2(xi + 1, yi), a),
    lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), a),
    b,
  );
}

/** Hills with smaller hills on them, for clouds, grain and rough edges. */
export function fbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let size = 0.5;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += size * noise(x, y);
    total += size;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.2;
    size *= 0.5;
  }
  return sum / total;
}

/** Stamps a soft round light of radius `r` at `x`, `y`. */
export type Glow = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: RGB,
  alpha: number,
) => void;

/** Glows for one stage. Each color is drawn once and then stamped. */
export function makeGlow(stage: Stage): Glow {
  const kept = new Map<string, HTMLCanvasElement>();
  const N = 256;
  const paint = (color: RGB) => {
    const { el, c } = stage.canvas(N, N, 1);
    const image = c.createImageData(N, N);
    const r = seeded(9);
    for (let i = 0, y = 0.5 - N / 2; y < N / 2; y++)
      for (let x = 0.5 - N / 2; x < N / 2; x++, i += 4) {
        const alpha = 255 * clamp(1 - Math.hypot(x, y) / (N / 2)) ** 2.4;
        // Rounded up or down by chance, so that a faint glow has no rings.
        const jitter = (r() - 0.5) * Math.min(7, alpha * 2);
        image.data.set(color, i);
        image.data[i + 3] = alpha < 0.4 ? 0 : clamp(alpha + jitter, 0, 255);
      }
    c.putImageData(image, 0, 0);
    return el;
  };
  return (c, x, y, r, color, alpha) => {
    if (alpha <= 0.003 || r <= 0) return;
    const key = color.join();
    let el = kept.get(key);
    if (!el) kept.set(key, (el = paint(color)));
    const was = c.globalAlpha;
    c.globalAlpha = was * clamp(alpha);
    c.drawImage(el, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = was;
  };
}

/** A gradient with its colors, each with where it goes from 0 to 1. */
export function shade(
  gradient: CanvasGradient,
  ...stops: [at: number, color: string][]
): CanvasGradient {
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}

export { rgba, type RGB } from "./canvas";
