// Halloween. Seven bats that flap around the edges of the page, over smoke that
// drifts along the bottom of it. Both keep away from the mouse.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  fbm,
  lerp,
  seeded,
  smooth,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** Speeds are in pixels a step. */
interface Bat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Where its wings are in a flap, in radians, and how far they go a step. */
  wing: number;
  flap: number;
  phase: number;
  home: Home;
}

/** The part of the window a bat turns around in. */
interface Home {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Flies out on one side and back in on the other. */
  across: boolean;
}

/** A puff of smoke. It rises, swells and thins out, and then starts again. */
interface Puff {
  x: number;
  y: number;
  r: number;
  /** How far along it is, from 0 to 1, and how far it gets in a step. */
  life: number;
  pace: number;
  drift: number;
  turn: number;
  spin: number;
  look: HTMLCanvasElement;
  /** How far the mouse has pushed it. */
  dx: number;
  dy: number;
}

/** How far a bat sees another one, and the mouse. */
const NEAR = 85;
const SCARED = 130;
/** How far from the mouse the smoke parts. */
const PARTS = 190;

/** The smoke, on a light page and on a dark one: plum, and moonlight. */
const LIGHT: readonly RGB[] = [
  [138, 124, 168],
  [158, 148, 178],
];
const DARK: readonly RGB[] = [
  [104, 90, 142],
  [82, 90, 128],
];

/** One curl of smoke, drawn once and stamped for many puffs. */
function smoke(S: Stage, color: RGB, seed: number): HTMLCanvasElement {
  const N = 160;
  const { el, c } = S.canvas(N, N, 1);
  const image = c.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const x = (i % N) / N;
    const y = Math.floor(i / N) / N;
    // Noise that is bent by more noise curls like smoke
    const a = fbm(x * 3 + seed, y * 3, 3);
    const b = fbm(x * 3, y * 3 + seed + 9, 3);
    const f = fbm(x * 3.2 + a * 2.6 + seed, y * 3.2 + b * 2.6, 4);
    const edge = smooth(1, 0.15, Math.hypot(x - 0.5, y - 0.5) * 2);
    image.data.set(color, i * 4);
    image.data[i * 4 + 3] = 255 * edge * smooth(0.28, 0.72, f);
  }
  c.putImageData(image, 0, 0);
  return el;
}

export function bats(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(1031);
  const sign = makeBoard(S, "Happy Halloween!", {
    x: phone ? 14 : clamp(W * 0.055, 22, 80),
    post: phone ? 30 : 46,
    tilt: 3,
    board: [74, 52, 60],
    edge: [118, 86, 84],
    ink: "#ffd9a0",
  });
  // Down both sides, and across the window under the text
  const sides = { top: H * 0.18, bottom: H * 0.86, across: false };
  const left: Home = { ...sides, left: 18, right: Math.max(90, W * 0.11) };
  const right: Home = { ...sides, left: W - left.right, right: W - left.left };
  const low: Home = {
    left: -Infinity,
    right: Infinity,
    top: H * 0.86,
    bottom: H - 24,
    across: true,
  };
  const bat = (
    home: Home,
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
  ): Bat => ({
    x: W * x,
    y: H * y,
    vx,
    vy,
    size,
    wing: r() * TAU,
    flap: 0.24 + r() * 0.07,
    phase: r() * TAU,
    home,
  });
  const flock = [
    bat(left, 0.06, 0.34, 0.6, 0.4, 13),
    bat(left, 0.09, 0.56, -0.4, -0.5, 11),
    bat(right, 0.91, 0.38, -0.5, 0.45, 13.5),
    bat(right, 0.94, 0.62, 0.35, -0.4, 10.5),
    bat(low, 0.22, 0.91, 1.25, -0.1, 12),
    bat(low, 0.5, 0.93, -1.1, 0.08, 11.5),
    bat(low, 0.74, 0.89, -1.3, -0.06, 12.5),
  ];

  const looks = [0, 1, 2, 3].map((n) =>
    smoke(S, (dark ? DARK : LIGHT)[n % 2]!, n * 17 + 3),
  );
  const big = phone ? 0.72 : 1;
  const start = (p: Puff) => {
    p.x = lerp(-0.12, 1.02, r()) * W;
    p.y = H + lerp(-14, 40, r()) * big;
    p.r = lerp(80, 150, r()) * big;
    p.life = 0;
  };
  const puffs = Array.from({ length: Math.ceil(W / 32) + 14 }, (_, n) => {
    const p: Puff = {
      x: 0,
      y: 0,
      r: 0,
      life: 0,
      pace: 1 / lerp(500, 1000, r()),
      drift: lerp(0.15, 0.55, r()),
      turn: r() * TAU,
      spin: (r() - 0.5) * 0.004,
      look: looks[n % looks.length]!,
      dx: 0,
      dy: 0,
    };
    start(p);
    // Some of it has been there for a while already
    p.life = r();
    return p;
  });
  let mouse: [x: number, y: number] | undefined;

  const fly = (b: Bat, time: number) => {
    // Beside others, it keeps its distance and goes the same way
    let count = 0;
    let vx = 0;
    let vy = 0;
    for (const o of flock) {
      const d = Math.hypot(b.x - o.x, b.y - o.y);
      if (o === b || d > NEAR || d < 0.5) continue;
      const push = ((1 - d / NEAR) * 0.12) / d;
      b.vx += (b.x - o.x) * push;
      b.vy += (b.y - o.y) * push;
      vx += o.vx;
      vy += o.vy;
      count++;
    }
    if (count) {
      b.vx += (vx / count - b.vx) * 0.015;
      b.vy += (vy / count - b.vy) * 0.015;
    }
    const { home } = b;
    if (b.x < home.left) b.vx += 0.08;
    if (b.x > home.right) b.vx -= 0.08;
    if (b.y < home.top) b.vy += 0.06;
    if (b.y > home.bottom) b.vy -= 0.08;
    if (home.across && Math.abs(b.vx) < 0.7) b.vx += b.vx < 0 ? -0.03 : 0.03;
    if (mouse) {
      const dx = b.x - mouse[0];
      const dy = b.y - mouse[1];
      const d = Math.hypot(dx, dy);
      if (d < SCARED && d > 0.5) {
        const flee = ((1 - d / SCARED) * 0.25) / d;
        b.vx += dx * flee;
        b.vy += dy * flee;
      }
    }
    b.vy += Math.sin(time * 2 + b.phase) * 0.02;
    const slow = Math.min(
      1,
      (home.across ? 2.1 : 1.35) / Math.hypot(b.vx, b.vy),
    );
    b.vx *= slow;
    b.vy *= slow;
    b.x += b.vx;
    b.y += b.vy;
    b.wing += b.flap;
    if (!home.across) return;
    if (b.x > W + 32) b.x = -28;
    if (b.x < -32) b.x = W + 28;
  };

  const drift = (p: Puff) => {
    p.life += p.pace;
    if (p.life > 1) start(p);
    p.x += p.drift;
    p.turn += p.spin;
    let dx = 0;
    let dy = 0;
    if (mouse) {
      const x = p.x - mouse[0];
      const y = height(p) - mouse[1];
      const d = Math.hypot(x, y);
      if (d < PARTS && d > 1) {
        const push = ((1 - d / PARTS) * 95) / d;
        dx = x * push;
        dy = y * push * 0.6;
      }
    }
    p.dx += (dx - p.dx) * 0.06;
    p.dy += (dy - p.dy) * 0.06;
  };
  const height = (p: Puff) => p.y - p.life * 105 * big;

  const drawSmoke = (c: CanvasRenderingContext2D, p: Puff) => {
    const size = p.r * lerp(0.75, 1.35, p.life);
    c.save();
    c.globalAlpha =
      (dark ? 0.6 : 0.55) * smooth(0, 0.22, p.life) * smooth(1, 0.35, p.life);
    c.translate(p.x + p.dx, height(p) + p.dy);
    // Wider than it is high, however it has turned
    c.scale(1.35, 0.8);
    c.rotate(p.turn);
    c.drawImage(p.look, -size, -size, size * 2, size * 2);
    c.restore();
  };

  const draw = (c: CanvasRenderingContext2D, b: Bat) => {
    const s = b.size;
    const wing = Math.sin(b.wing);
    const tip = -0.95 * wing;
    const mid = -0.45 * wing - 0.47;
    c.save();
    c.translate(b.x, b.y);
    // Leans the way it climbs or dives, and turns through level
    c.rotate(clamp(b.vy * 0.18, -0.55, 0.55) * clamp(b.vx * 3, -1, 1));
    c.scale(s, s);
    c.beginPath();
    c.moveTo(0, -0.18);
    // Ear, wing and its three points on the right, and back on the left
    c.lineTo(0.18, -0.42);
    c.lineTo(0.26, -0.16);
    c.quadraticCurveTo(0.85, mid, 1.52, tip);
    c.quadraticCurveTo(1.08, tip * 0.25 + 0.32, 0.9, 0.28);
    c.quadraticCurveTo(0.62, 0.12, 0.42, 0.32);
    c.quadraticCurveTo(0.2, 0.16, 0, 0.38);
    c.quadraticCurveTo(-0.2, 0.16, -0.42, 0.32);
    c.quadraticCurveTo(-0.62, 0.12, -0.9, 0.28);
    c.quadraticCurveTo(-1.08, tip * 0.25 + 0.32, -1.52, tip);
    c.quadraticCurveTo(-0.85, mid, -0.26, -0.16);
    c.lineTo(-0.18, -0.42);
    c.closePath();
    c.fillStyle = dark ? "rgba(34,24,48,.94)" : "rgba(36,22,46,.9)";
    c.strokeStyle = dark ? "rgba(251,146,60,.78)" : "rgba(249,115,22,.25)";
    c.lineWidth = (dark ? 1.15 : 0.7) / s;
    c.fill();
    c.stroke();
    c.restore();
  };

  return {
    close: sign.close,
    step(_, time) {
      for (const b of flock) fly(b, time);
      for (const p of puffs) drift(p);
    },
    move(x, y) {
      mouse = [x, y];
    },
    leave() {
      mouse = undefined;
    },
    pose() {},
    draw(c, air) {
      for (const p of puffs) drawSmoke(air, p);
      for (const b of flock) draw(c, b);
      // In front of the bats, so it can always be read
      sign.draw(c);
    },
  };
}
