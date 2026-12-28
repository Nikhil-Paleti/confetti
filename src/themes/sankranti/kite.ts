// How a kite flies: the wind, its string and its tail. Distances are in CSS
// pixels and speeds in pixels a second.
import { clamp, noise, smooth } from "../shared/draw";

/** A point of a string or a tail. It moves on from where it just was. */
interface Knot {
  x: number;
  y: number;
  px: number;
  py: number;
}

/** Wind on its way to a kite. */
interface Gust {
  at: number;
  x: number;
  y: number;
}

export interface Spot {
  x: number;
  y: number;
}

export interface Kite {
  size: number;
  /** Where it flies when nobody moves it. */
  home: Spot;
  /** Where its string is tied, under the window. */
  peg: Spot;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Which way its nose points: 0 is up, and it grows to the right. */
  turn: number;
  spin: number;
  /** How far it is turned from the visitor, -1 to 1. */
  bank: number;
  /** What is left of a loop, in radians: over 0 is to the right. */
  loop: number;
  /** How much string is out. */
  line: number;
  string: Knot[];
  tail: Knot[];
  gusts: Gust[];
  /** Makes each one drift in its own time. */
  own: number;
}

/** The window that the kites stay in. */
export interface Sky {
  w: number;
  h: number;
}

const DT = 1 / 60;
const TAU = Math.PI * 2;
/** How hard and how loosely the string brings a kite home. */
const PULL = 2.5;
const DRAG = 1.5;
const TOP_SPEED = 1500;
/** A gust this strong sends a kite into a loop. */
const LOOP_AT = 620;
const LOOP_SPEED = 470;
const STRING = 14;
const TAIL = 9;

const chain = (n: number, from: Spot, to: Spot): Knot[] =>
  Array.from({ length: n }, (_, i) => {
    const x = from.x + ((to.x - from.x) * i) / (n - 1);
    const y = from.y + ((to.y - from.y) * i) / (n - 1);
    return { x, y, px: x, py: y };
  });

const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

/** From a spot on the kite, measured in its sizes, to one on the page. */
export function onKite(k: Kite, x: number, y: number): Spot {
  const sin = Math.sin(k.turn) * k.size;
  const cos = Math.cos(k.turn) * k.size;
  return { x: k.x + x * cos - y * sin, y: k.y + x * sin + y * cos };
}

/** Where its string is tied to it, and where its tail starts. */
const knot = (k: Kite) => onKite(k, 0, 0.25);
const tip = (k: Kite) => onKite(k, 0, 1.36);

/** A little more string than it takes to get home, so that it sags. */
const slack = (k: Kite) => apart(k.home, k.peg) * 1.004;

export function makeKite(
  size: number,
  home: Spot,
  peg: Spot,
  own: number,
): Kite {
  const k: Kite = {
    ...{ size, home, peg, own, ...home },
    ...{ vx: 0, vy: 0, turn: 0, spin: 0, bank: 0, loop: 0, line: 0 },
    ...{ string: [], tail: [], gusts: [] },
  };
  k.line = slack(k);
  k.string = chain(STRING, peg, knot(k));
  const from = tip(k);
  k.tail = chain(TAIL, from, { x: from.x, y: from.y + size * 3.2 });
  return k;
}

/**
 * Wind from a stroke of the mouse, which ended at `x`, `y`. The faster the
 * stroke, the farther and harder it blows. It takes a moment to get there.
 */
export function blow(
  k: Kite,
  now: number,
  x: number,
  y: number,
  dx: number,
  dy: number,
): void {
  const speed = Math.hypot(dx, dy) / DT;
  if (speed < 20) return;
  const far = Math.hypot(k.x - x, k.y - y);
  const reach = 190 + Math.min(speed * 0.14, 380);
  if (far > reach * 2) return;
  // Right under the mouse it is calmer, so that a kite can be caught.
  const force =
    Math.exp(-((far / reach) ** 2)) *
    (1 + 1.3 * smooth(300, 2600, speed)) *
    (0.35 + 0.65 * smooth(k.size, k.size * 4, far));
  const most = Math.min(1, 150 / Math.hypot(dx, dy));
  k.gusts.push({
    at: now + far / 1500,
    x: dx * most * force,
    y: dy * most * force,
  });
}

/** A puff of wind from under it, for a click at `x`, `y`. */
export function lift(
  k: Kite,
  now: number,
  x: number,
  y: number,
  reach: number,
) {
  const far = Math.hypot(k.x - x, k.y - y);
  const force = clamp(1 - far / reach);
  k.gusts.push({
    at: now + far / 1500,
    x: (k.x < x ? -90 : 90) * force,
    y: -230 * force,
  });
}

/** Lets a kite go at the speed that the hand had. */
export function fling(k: Kite, vx: number, vy: number): void {
  const speed = Math.hypot(vx, vy);
  const most = Math.min(1, TOP_SPEED / (speed || 1));
  k.vx = vx * most;
  k.vy = vy * most;
  if (speed > 900) startLoop(k);
}

/** Up first, and then around. */
function startLoop(k: Kite): void {
  if (!k.loop) k.loop = k.vx > 0 ? -TAU : TAU;
}

/** Moves a kite on by one 60th of a second. `hand` is what holds it, if any. */
export function fly(k: Kite, now: number, sky: Sky, hand?: Spot): void {
  let windX = (noise(now * 0.35, k.own * 9) - 0.5) * 60;
  let windY = (noise(now * 0.3, k.own * 9 + 40) - 0.5) * 34;
  let gustX = 0;
  let gustY = 0;
  k.gusts = k.gusts.filter((g) => {
    if (g.at > now) return true;
    gustX += g.x;
    gustY += g.y;
    return false;
  });
  const gust = Math.hypot(gustX, gustY);

  if (hand) {
    // A hand is quick, but the kite still trails a little behind it.
    k.loop = 0;
    k.gusts.length = 0;
    k.vx += ((hand.x - k.x) * 420 - k.vx * 34) * DT;
    k.vy += ((hand.y - k.y) * 420 - k.vy * 34) * DT;
  } else {
    // A kite climbs when the wind hits it.
    k.vx += gustX * 2;
    k.vy += gustY * 2 - gust * 0.6;
    const homeX = k.home.x + windX * 0.5 - k.x;
    const homeY = k.home.y + windY * 0.6 - k.y;
    const pull =
      PULL *
      PULL *
      Math.min(1, 210 / Math.hypot(homeX, homeY)) *
      (k.loop ? 0.25 : 1);
    k.vx += (homeX * pull - k.vx * DRAG) * DT;
    k.vy += (homeY * pull - k.vy * DRAG) * DT;
    const speed = Math.hypot(k.vx, k.vy);
    if (gust > 8 && speed > LOOP_AT) startLoop(k);
    let bend = 0;
    if (k.loop) {
      bend = Math.sign(k.loop) * Math.min(Math.abs(k.loop), 5.6 * DT);
      k.loop -= bend;
      if (Math.abs(k.loop) < 0.01) k.loop = 0;
      const keep = 1 + (LOOP_SPEED / (speed || 1) - 1) * 0.12;
      k.vx *= keep;
      k.vy *= keep;
    } else if (speed > 1) {
      // It goes where its nose points, which makes a swoop of every push.
      const off = angle(Math.atan2(k.vx, -k.vy), k.turn);
      bend = clamp(off * 1.5, -2.4, 2.4) * DT * smooth(80, 420, speed);
    }
    [k.vx, k.vy] = [
      k.vx * Math.cos(bend) - k.vy * Math.sin(bend),
      k.vx * Math.sin(bend) + k.vy * Math.cos(bend),
    ];
  }

  const speed = Math.hypot(k.vx, k.vy);
  const most = hand ? 4000 : TOP_SPEED;
  if (speed > most) {
    k.vx *= most / speed;
    k.vy *= most / speed;
  }
  k.x += k.vx * DT;
  k.y += k.vy * DT;
  stayIn(k, sky);
  holdLine(k, sky, !!hand);

  // The nose turns away from the string, or the way that it flies.
  const upX = (k.x - k.peg.x) * 0.35;
  const upY = k.y - k.peg.y;
  const up = 300 / (Math.hypot(upX, upY) || 1);
  const lean = Math.sin(now * 0.8 + k.own * 5) * 26 + windX * 0.5;
  const wish = k.loop
    ? Math.atan2(k.vx, -k.vy)
    : Math.atan2(upX * up + k.vx * 0.85 + lean, -(upY * up + k.vy * 0.85));
  const off = angle(k.turn, wish);
  k.spin += (off * (k.loop ? 260 : 90) - k.spin * (k.loop ? 26 : 10)) * DT;
  k.turn += k.spin * DT;
  const side = clamp(k.spin * 0.16 + (k.vx * Math.cos(k.turn)) / 900, -1, 1);
  k.bank += (side - k.bank) * 0.14;

  // Loose string bends back into the window.
  for (const n of k.string) n.x += (clamp(n.x, 8, sky.w - 8) - n.x) * 0.15;
  swing(k.string, k.peg, knot(k), k.line / (STRING - 1), 30, windX * 2, 14);
  const flap = Math.sin(now * 5.5 + k.own * 7) * 120;
  swing(
    k.tail,
    tip(k),
    undefined,
    (k.size * 3.2) / (TAIL - 1),
    620,
    windX * 5 + flap,
    6,
  );
}

/** The shortest turn from `a` to `b`. */
function angle(a: number, b: number): number {
  const d = (b - a) % TAU;
  return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
}

/** Turns a kite back softly at the edges of the window. */
function stayIn(k: Kite, { w, h }: Sky): void {
  const room = k.size * 1.1;
  const x = clamp(k.x, room, w - room);
  const y = clamp(k.y, room, h - room * 2);
  if (x !== k.x) k.vx *= -0.35;
  if (y !== k.y) k.vy *= -0.35;
  k.x = x;
  k.y = y;
}

/**
 * Lets out string when the kite pulls and takes it in again later. A tight
 * string holds the kite back, and at its end the kite can only swing.
 */
function holdLine(k: Kite, { w, h }: Sky, held: boolean): void {
  const rest = slack(k);
  const end = held ? Math.max(h * 1.1, w * 0.55, rest * 1.2) : rest * 1.45;
  const out = apart(k, k.peg);
  if (out > k.line) {
    const nx = (k.x - k.peg.x) / out;
    const ny = (k.y - k.peg.y) / out;
    const away = k.vx * nx + k.vy * ny;
    if (away > 0 && !held) {
      k.vx -= nx * away * 0.05;
      k.vy -= ny * away * 0.05;
    }
    const longest = Math.max(end, k.line - 9);
    if (out > longest) {
      k.x = k.peg.x + nx * longest;
      k.y = k.peg.y + ny * longest;
      if (away > 0) {
        k.vx -= nx * away;
        k.vy -= ny * away;
      }
    }
    k.line = Math.min(out, longest);
  } else k.line += (Math.max(rest, out) - k.line) * 0.07;
}

/** Moves a string or a tail that hangs from `from`, and maybe up to `to`. */
function swing(
  knots: Knot[],
  from: Spot,
  to: Spot | undefined,
  gap: number,
  weight: number,
  wind: number,
  passes: number,
): void {
  for (const n of knots) {
    const vx = (n.x - n.px) * 0.965;
    const vy = (n.y - n.py) * 0.965;
    n.px = n.x;
    n.py = n.y;
    n.x += vx + wind * DT * DT;
    n.y += vy + weight * DT * DT;
  }
  const last = knots.length - 1;
  for (let pass = 0; pass < passes; pass++) {
    Object.assign(knots[0]!, from);
    if (to) Object.assign(knots[last]!, to);
    for (let i = 0; i < last; i++) {
      const a = knots[i]!;
      const b = knots[i + 1]!;
      const d = apart(a, b);
      // It can hang loose, but it can't stretch.
      if (d <= gap) continue;
      const share = i === 0 ? 0 : to && i === last - 1 ? 1 : 0.5;
      const x = ((b.x - a.x) * (d - gap)) / d;
      const y = ((b.y - a.y) * (d - gap)) / d;
      a.x += x * share;
      a.y += y * share;
      b.x -= x * (1 - share);
      b.y -= y * (1 - share);
    }
  }
  Object.assign(knots[0]!, from);
  if (to) Object.assign(knots[last]!, to);
}
