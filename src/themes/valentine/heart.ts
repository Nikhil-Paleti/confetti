// How a heart moves: it floats like a balloon, and is soft where it is hit.
import { clamp, lerp } from "../shared/draw";
import type { Look } from "./skin";

/** Some of the round parts that a heart is made of, when it is touched. */
interface Ball {
  x: number;
  y: number;
  r: number;
}

export interface Heart extends Look {
  vx: number;
  vy: number;
  /** How fast it turns. */
  spin: number;
  /** From its middle to each side. */
  size: number;
  /** Where it floats up, and how fast. */
  lane: number;
  lift: number;
  /** So that no two sway together. */
  phase: number;
  /** How fast the skin stretches, and how far it is pressed. */
  wx: number;
  wy: number;
  px: number;
  py: number;
  /** Whether all of it has been in the window. */
  seen: boolean;
  /** Whether it was thrown at the top of the window, and bounces off it. */
  roof: boolean;
  /** When it last hit another one hard. */
  hit: number;
  balls: readonly Ball[];
}

/** Where a heart is held, on the heart, and where the hand is. */
export interface Hold {
  heart: Heart;
  x: number;
  y: number;
  handX: number;
  handY: number;
  /** How fast it went, to feel when it is pulled. */
  vx: number;
  vy: number;
}

/** The window, and how much of a heart may hang out at its sides. */
export interface Room {
  w: number;
  h: number;
  out: number;
}

const BALLS: readonly Ball[] = [
  { x: -0.47, y: -0.36, r: 0.54 },
  { x: 0.47, y: -0.36, r: 0.54 },
  { x: 0, y: 0.22, r: 0.56 },
  { x: 0, y: 0.6, r: 0.26 },
];

function placeBalls(h: Heart): void {
  const cos = Math.cos(h.turn) * h.size;
  const sin = Math.sin(h.turn) * h.size;
  h.balls = BALLS.map(({ x, y, r }) => ({
    x: h.x + x * cos - y * sin,
    y: h.y + x * sin + y * cos,
    r: r * h.size,
  }));
}

export function makeHeart(
  start: Pick<
    Heart,
    "x" | "y" | "size" | "turn" | "skin" | "phase" | "lane" | "lift"
  >,
): Heart {
  const heart: Heart = {
    ...start,
    vx: 0,
    vy: 0,
    spin: 0,
    sx: 0,
    sy: 0,
    wx: 0,
    wy: 0,
    px: 0,
    py: 0,
    wide: 1,
    seen: false,
    roof: false,
    hit: -1,
    balls: [],
  };
  placeBalls(heart);
  return heart;
}

/** Whether this spot is on it, or no farther from it than `room`. */
export const isOn = (h: Heart, x: number, y: number, room = 0) =>
  h.balls.some((b) => Math.hypot(x - b.x, y - b.y) < b.r + room);

/**
 * Speeds it up by `speed` in the direction `nx`, `ny`. It turns when it isn't
 * pushed in its middle, and is pressed in by `dent` pixels.
 */
export function push(
  h: Heart,
  nx: number,
  ny: number,
  speed: number,
  x: number,
  y: number,
  dent: number,
): void {
  h.vx += nx * speed;
  h.vy += ny * speed;
  h.spin +=
    (((x - h.x) * ny - (y - h.y) * nx) * speed) / (h.size * h.size * 0.42);
  const flat = Math.min(0.3, dent / h.size);
  h.px -= flat * (nx * nx - ny * ny);
  h.py -= flat * 2 * nx * ny;
}

/**
 * Keeps two of them apart. Answers where they met and how fast, if they did.
 * The one that is held doesn't give way.
 */
export function bump(
  a: Heart,
  b: Heart,
  dt: number,
  held?: Heart,
): { x: number; y: number; speed: number } | undefined {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (a.size + b.size) * 1.08) return;
  const [ma, mb] = [a.size ** 2, b.size ** 2];
  const m = (ma * mb) / (ma + mb);
  let met: { x: number; y: number; speed: number } | undefined;
  for (const p of a.balls)
    for (const q of b.balls) {
      const far = Math.hypot(p.x - q.x, p.y - q.y) || 1;
      const deep = p.r + q.r - far;
      if (deep <= 0) continue;
      const nx = (p.x - q.x) / far;
      const ny = (p.y - q.y) / far;
      const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      const force = m * (deep * 560 + speed * 2.6) * dt;
      if (force <= 0) continue;
      const x = q.x + nx * q.r;
      const y = q.y + ny * q.r;
      if (a !== held) push(a, nx, ny, force / ma, x, y, deep * 0.62);
      if (b !== held) push(b, -nx, -ny, force / mb, x, y, deep * 0.62);
      if (!met || speed > met.speed) met = { x, y, speed };
    }
  return met;
}

/** A stroke of the mouse from one spot to another, in `dt` seconds. */
export function bat(
  h: Heart,
  from: { x: number; y: number },
  to: { x: number; y: number },
  dt: number,
): void {
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  const speed = far / dt;
  // A slow mouse can come close and take one.
  if (speed < 240) return;
  const nx = (to.x - from.x) / far;
  const ny = (to.y - from.y) / far;
  const along = clamp((h.x - from.x) * nx + (h.y - from.y) * ny, 0, far);
  const dx = h.x - from.x - nx * along;
  const dy = h.y - from.y - ny * along;
  const near = 1 - Math.hypot(dx, dy) / (h.size + 26);
  if (near <= 0) return;
  const reach = Math.sqrt(near) * clamp(30 / h.size, 0.55, 1.2);
  const gain = Math.min(760, speed * 0.6) * reach - h.vx * nx - h.vy * ny;
  if (gain <= 0) return;
  push(
    h,
    nx,
    ny,
    gain * 0.75,
    h.x - dx * 0.8 - nx * h.size * 0.4,
    h.y - dy * 0.8 - ny * h.size * 0.4,
    h.size * 0.2 * near,
  );
}

/** Takes hold of it at this spot. */
export function hold(heart: Heart, x: number, y: number): Hold {
  const cos = Math.cos(heart.turn);
  const sin = Math.sin(heart.turn);
  const dx = ((x - heart.x) / heart.size) * 0.8;
  const dy = ((y - heart.y) / heart.size) * 0.8;
  // It gives a little under the hand.
  heart.px -= 0.5;
  return {
    heart,
    x: dx * cos + dy * sin,
    y: dy * cos - dx * sin,
    handX: x,
    handY: y,
    vx: 0,
    vy: 0,
  };
}

/** It hangs from where it is held, and swings. */
function hang(h: Heart, held: Hold, dt: number): void {
  const cos = Math.cos(h.turn) * h.size;
  const sin = Math.sin(h.turn) * h.size;
  const gx = held.x * cos - held.y * sin;
  const gy = held.x * sin + held.y * cos;
  h.vx += ((held.handX - gx - h.x) * 900 - h.vx * 42) * dt;
  h.vy += ((held.handY - gy - h.y) * 900 - h.vy * 42) * dt;
  const pull = gx * (h.vy - held.vy) - gy * (h.vx - held.vx);
  h.spin +=
    ((pull / h.size ** 2) * 9 - h.spin * 2.4 - Math.sin(h.turn) * 16) * dt;
  held.vx = lerp(held.vx, h.vx, 0.3);
  held.vy = lerp(held.vy, h.vy, 0.3);
}

/** Moves it on by `dt` seconds. */
export function float(
  h: Heart,
  time: number,
  dt: number,
  room: Room,
  held?: Hold,
): void {
  if (held?.heart === h) hang(h, held, dt);
  else {
    const speed = Math.hypot(h.vx, h.vy);
    const drag = (0.6 + speed * 0.0009) * dt;
    h.vx += (Math.sin(time * 0.5 + h.phase) * 7 - h.vx) * drag;
    h.vy += (-h.lift - h.vy) * drag;
    // When it has slowed down it goes back to its own way up.
    if (speed < 160) h.vx += clamp((h.lane - h.x) * 0.3, -36, 36) * dt;
    const sway = Math.sin(time * 0.7 + h.phase) * 0.2;
    h.spin += (-Math.sin(h.turn - sway) * 7.5 - h.spin * 1.15) * dt;
  }
  h.spin = clamp(h.spin, -11, 11);
  h.x += h.vx * dt;
  h.y += h.vy * dt;
  h.turn += h.spin * dt;

  const out = room.out * h.size;
  const wall = (nx: number, ny: number, deep: number, x: number, y: number) => {
    if (deep <= 0) return;
    const into = Math.max(0, -(h.vx * nx + h.vy * ny));
    push(h, nx, ny, (deep * 330 + into * 1.5) * dt, x, y, deep * 0.8);
  };
  // Only one that was thrown bounces off the top. Others float on out.
  const high = h.balls.some(({ y, r }) => y < r);
  h.roof = high && (h.roof || h.vy < -170);
  for (const { x, y, r } of h.balls) {
    wall(1, 0, r - out - x, 0, y);
    wall(-1, 0, x + r - out - room.w, room.w, y);
    // The floor, but not for one that comes up from below it
    if (h.seen && h.vy > -5) wall(0, -1, y + r - room.h, x, room.h);
    if (h.roof) wall(0, 1, r - y, x, 0);
  }
  h.seen ||= h.y < room.h - h.size;
  placeBalls(h);
}

/** The skin is a loose spring, and speed draws it out a little. */
export function wobble(h: Heart, time: number, dt: number): void {
  const speed = Math.hypot(h.vx, h.vy) || 1;
  const long = Math.min(0.16, speed * 0.00011) / speed ** 2;
  const x = clamp(h.px + long * (h.vx ** 2 - h.vy ** 2), -0.34, 0.34);
  const y = clamp(h.py + long * 2 * h.vx * h.vy, -0.34, 0.34);
  h.wx += ((x - h.sx) * 460 - h.wx * 7.5) * dt;
  h.wy += ((y - h.sy) * 460 - h.wy * 7.5) * dt;
  h.sx = clamp(h.sx + h.wx * dt, -0.31, 0.31);
  h.sy = clamp(h.sy + h.wy * dt, -0.31, 0.31);
  h.px = h.py = 0;
  h.wide = 1 - 0.16 * (0.5 + 0.5 * Math.sin(time * 0.8 + h.phase * 3)) ** 2;
}
