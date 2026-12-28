import { expect, it } from "vitest";
import {
  bat,
  bump,
  float,
  hold,
  isOn,
  makeHeart,
  wobble,
  type Heart,
  type Hold,
} from "./heart";

const ROOM = { w: 1200, h: 700, out: 0 };
const make = (x: number, y: number, size = 40) =>
  makeHeart({ x, y, size, turn: 0, skin: 0, phase: 1, lane: x, lift: 25 });

/** Runs them for a while, and answers how far the first one was squashed. */
function wait(hearts: Heart[], seconds: number, held?: Hold): number {
  const dt = 1 / 120;
  let most = 0;
  for (let t = 0; t < seconds; t += dt) {
    for (const h of hearts) float(h, t, dt, ROOM, held);
    for (const [i, a] of hearts.entries())
      for (const b of hearts.slice(i + 1)) bump(a, b, dt, held?.heart);
    for (const h of hearts) wobble(h, t, dt);
    most = Math.max(most, Math.hypot(hearts[0]!.sx, hearts[0]!.sy));
  }
  return most;
}

it("floats up in its own lane, the right way up", () => {
  const heart = make(300, 600);
  wait([heart], 10);
  expect(heart.y).toBeLessThan(450);
  expect(Math.abs(heart.x - 300)).toBeLessThan(40);
  expect(Math.abs(heart.turn)).toBeLessThan(0.4);
});

it("is batted by a fast mouse, but not by a slow one", () => {
  const slow = make(300, 400);
  bat(slow, { x: 299, y: 400 }, { x: 301, y: 400 }, 1 / 60);
  expect(slow.vx).toBe(0);
  const fast = make(300, 400);
  bat(fast, { x: 280, y: 400 }, { x: 310, y: 400 }, 1 / 60);
  expect(fast.vx).toBeGreaterThan(300);
  const far = make(300, 600);
  bat(far, { x: 280, y: 400 }, { x: 310, y: 400 }, 1 / 60);
  expect(far.vx).toBe(0);
});

it("squashes and moves on what it is thrown at", () => {
  const thrown = make(300, 400);
  const other = make(450, 400);
  thrown.vx = 900;
  expect(wait([thrown, other], 0.4)).toBeGreaterThan(0.2);
  expect(other.vx).toBeGreaterThan(100);
  expect(other.x).toBeGreaterThan(470);
  wait([thrown, other], 3);
  expect(Math.hypot(thrown.sx, thrown.sy)).toBeLessThan(0.05);
});

it("follows the hand that holds it", () => {
  const heart = make(300, 400);
  const held = hold(heart, 310, 390);
  held.handX = 700;
  held.handY = 200;
  wait([heart], 1, held);
  expect(isOn(heart, 700, 200)).toBe(true);
});

it("stays in the window when it is thrown at its edges", () => {
  for (const [vx, vy] of [
    [-1700, 0],
    [1700, 0],
    [0, 1700],
    [0, -1700],
  ] as const) {
    const heart = make(600, 350);
    heart.seen = true;
    Object.assign(heart, { vx, vy });
    wait([heart], 1.5);
    expect(heart.x).toBeGreaterThan(0);
    expect(heart.x).toBeLessThan(ROOM.w);
    expect(heart.y).toBeGreaterThan(0);
    expect(heart.y).toBeLessThan(ROOM.h);
  }
});
