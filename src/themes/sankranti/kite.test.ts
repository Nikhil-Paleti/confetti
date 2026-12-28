import { expect, it } from "vitest";
import { blow, fling, fly, lift, makeKite, type Kite, type Spot } from "./kite";

const SKY = { w: 1440, h: 844 };
const HOME = { x: 160, y: 500 };
const make = (home = HOME) => makeKite(20, home, { x: 110, y: 848 }, 1);
const away = (k: Kite) => Math.hypot(k.x - k.home.x, k.y - k.home.y);

/** Flies it for a while, and answers how far from home it got. */
function wait(k: Kite, seconds: number, from = 0, hand?: Spot): number {
  let most = 0;
  for (let i = 0; i < seconds * 60; i++) {
    fly(k, from + i / 60, SKY, hand);
    most = Math.max(most, away(k));
  }
  return most;
}

/** A stroke of the mouse to the right, 100px from the first kite. */
function stroke(k: Kite, speed: number): void {
  for (let x = 0; x < 300; x += speed / 60)
    blow(k, 0, x, HOME.y + 100, speed / 60, 0);
}

it("drifts near its home when nobody is there", () => {
  expect(wait(make(), 30)).toBeLessThan(40);
});

it("flies off in the wind of a stroke, and comes home", () => {
  const slow = make();
  stroke(slow, 200);
  const fast = make();
  stroke(fast, 1500);
  const far = wait(fast, 2);
  expect(far).toBeGreaterThan(60);
  expect(far).toBeGreaterThan(wait(slow, 2));
  wait(fast, 6, 2);
  expect(away(fast)).toBeLessThan(40);
});

it("feels the wind later when it is far away", () => {
  const k = make({ x: 700, y: 500 });
  blow(k, 0, 100, 500, 60, 0);
  expect(k.gusts[0]!.at).toBeCloseTo(0.4);
  fly(k, 0.3, SKY);
  expect(k.vx).toBeLessThan(5);
  fly(k, 0.5, SKY);
  expect(k.vx).toBeGreaterThan(20);
});

it("goes up on a click", () => {
  const k = make();
  lift(k, 0, HOME.x, HOME.y + 100, 400);
  wait(k, 0.3);
  expect(k.y).toBeLessThan(HOME.y - 20);
});

it("follows the hand, loops when it is flung, and comes home", () => {
  const k = make();
  wait(k, 1, 0, { x: 600, y: 300 });
  expect(k.x).toBeCloseTo(600, 0);
  expect(k.y).toBeCloseTo(300, 0);
  fling(k, -1400, -300);
  expect(k.loop).not.toBe(0);
  wait(k, 12, 1);
  expect(k.loop).toBe(0);
  expect(away(k)).toBeLessThan(40);
});

it("stays in the window, however hard it is thrown", () => {
  const k = make();
  for (const [vx, vy] of [
    [9000, 0],
    [-9000, -9000],
    [0, 9000],
  ] as const) {
    fling(k, vx, vy);
    for (let i = 0; i < 120; i++) {
      fly(k, i / 60, SKY);
      expect(k.x).toBeGreaterThan(0);
      expect(k.x).toBeLessThan(SKY.w);
      expect(k.y).toBeGreaterThan(0);
      expect(k.y).toBeLessThan(SKY.h);
    }
  }
});
