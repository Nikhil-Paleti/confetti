// Halloween. Seven bats that flap around the edges of the page and keep away
// from the mouse.
import { makeBoard } from "../shared/board";
import { TAU, clamp, lerp, seeded, type Stage } from "../shared/draw";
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

/** How far a bat sees another one, and the mouse. */
const NEAR = 85;
const SCARED = 130;
/** The middle of the page, which they leave clear to read. */
const COLUMN = 720;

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
  // Beside the page's column of text, where there is room for them. Otherwise
  // low down, and on across the window.
  const side = (W - COLUMN) / 2;
  const wide = side > 100;
  const sides = { top: H * 0.12, bottom: H * 0.9, across: false };
  const left: Home = { ...sides, left: 30, right: side - 30 };
  const right: Home = { ...sides, left: W - side + 30, right: W - 30 };
  const low: Home = {
    left: -Infinity,
    right: Infinity,
    top: H * 0.84,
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
    x: home.across ? W * x : lerp(home.left, home.right, x),
    y: H * y,
    vx,
    vy,
    size,
    wing: r() * TAU,
    flap: 0.24 + r() * 0.07,
    phase: r() * TAU,
    home,
  });
  const flock = wide
    ? [
        bat(left, 0.12, 0.3, 0.6, 0.4, 13),
        bat(left, 0.75, 0.52, -0.9, -0.5, 11),
        bat(left, 0.3, 0.72, 1.25, -0.1, 12),
        bat(right, 0.82, 0.24, -0.5, 0.45, 13.5),
        bat(right, 0.3, 0.42, 0.9, -0.4, 10.5),
        bat(right, 0.9, 0.64, -1.1, 0.08, 11.5),
        bat(right, 0.4, 0.84, -1.3, -0.06, 12.5),
      ]
    : [
        bat(low, 0.2, 0.9, 1.25, -0.1, 12),
        bat(low, 0.55, 0.93, -1.1, 0.08, 11),
        bat(low, 0.74, 0.86, -1.3, -0.06, 13),
        bat(low, 0.95, 0.89, 1, -0.2, 10.5),
      ];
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
    if (Math.abs(b.vx) < 0.7) b.vx += b.vx < 0 ? -0.03 : 0.03;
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
      (home.across ? 2.1 : 1.7) / Math.hypot(b.vx, b.vy),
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
    },
    move(x, y) {
      mouse = [x, y];
    },
    leave() {
      mouse = undefined;
    },
    pose() {},
    draw(c) {
      for (const b of flock) draw(c, b);
      // In front of the bats, so it can always be read
      sign.draw(c);
    },
  };
}
