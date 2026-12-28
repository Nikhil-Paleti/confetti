// The gold shells at the end. They fly like the ones for New Year's, but
// larger, and each spark cools from pale gold to an ember.
import {
  TAU,
  clamp,
  hash2,
  rgba,
  seeded,
  smooth,
  type Glow,
  type RGB,
  type Stage,
} from "../shared/draw";

/** Speeds are in pixels a step, and times in steps. */
interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  age: number;
  life: number;
  size: number;
  /** Where it has been, x and y in turn, and how many of those it keeps. */
  trail: number[];
  keep: number;
  /** Whether it flickers at the end, or bursts once more. */
  flickers: boolean;
  bursts: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  left: number;
  shell: Shell;
  trail: number[];
}

/** A round willow whose sparks hang and fall, or a palm whose tips crackle. */
export type Shell = "willow" | "palm";

const LIGHT: readonly RGB[] = [
  [226, 146, 0],
  [206, 112, 2],
  [172, 70, 12],
];
const DARK: readonly RGB[] = [
  [255, 218, 122],
  [255, 190, 74],
  [255, 136, 44],
];
const GRAVITY = 0.12;
/** Sparks are drawn together, by how hot and how bright they are. */
const LEVELS = 7;

export function makeShells(S: Stage, glow: Glow) {
  const { W, H, dark, phone } = S;
  const r = seeded(2027);
  const GOLD = dark ? DARK : LIGHT;
  const size = phone ? 2 : W < 1000 ? 3.2 : 4.5 * clamp(H / 760, 1, 1.4);
  const rockets: Rocket[] = [];
  let stars: Star[] = [];
  /** The light of each burst, from 0 to 1. */
  let flares: { x: number; y: number; age: number }[] = [];

  const star = (x: number, y: number, more: Partial<Star>): Star => ({
    x,
    y,
    vx: 0,
    vy: 0,
    drag: 0.957,
    gravity: 0.04,
    age: 0,
    life: 60,
    size: 1.5,
    trail: [x, y],
    keep: 34,
    flickers: false,
    bursts: false,
    ...more,
  });
  const burst = ({ x, y, shell }: Rocket) => {
    flares.push({ x, y, age: 0 });
    if (shell === "willow") {
      // Spread evenly over a ball
      const n = phone ? 76 : 116;
      for (let i = 0; i < n; i++) {
        const tilt = Math.acos(1 - (2 * (i + 0.5)) / n);
        const turn = i * 2.39996 + r() * 0.2;
        const v = (1.72 + r() * 0.34) * size;
        stars.push(
          star(x, y, {
            vx: Math.sin(tilt) * Math.cos(turn) * v,
            vy: Math.sin(tilt) * Math.sin(turn) * v - 0.35,
            gravity: 0.034 * size ** 0.4,
            life: 112 + r() * 46,
            size: 1.5 + r() * 0.8,
            keep: 38,
            flickers: r() < 0.55,
          }),
        );
      }
      return;
    }
    for (let i = 0; i < 26; i++) {
      const a = (TAU * i) / 26 + (r() - 0.5) * 0.12;
      const v = (1.5 + r() * 0.62) * size;
      stars.push(
        star(x, y, {
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 0.4,
          life: 54 + r() * 16,
          size: 2.3,
          bursts: true,
        }),
      );
    }
  };

  return {
    /** Sends one up from `from` on the floor, to burst at `x`, `y`. */
    launch(from: number, x: number, y: number, shell: Shell) {
      const floor = H - 30;
      const n = Math.round(clamp((H - 24 - y) / 9.5, 30, 52));
      rockets.push({
        x: from,
        y: floor,
        vx: (x - from) / n,
        vy: (y - floor) / n - 0.5 * GRAVITY * n,
        left: n,
        shell,
        trail: [],
      });
    },
    /** How much light a burst gives at an x, from 0 up. */
    lightAt: (x: number) =>
      flares.reduce(
        (sum, f) =>
          sum + (1 - f.age) * 0.5 * Math.exp(-(((x - f.x) / (W * 0.3)) ** 2)),
        0,
      ),
    step(dt: number, spit: (x: number, y: number) => void) {
      for (let i = rockets.length; i--;) {
        const p = rockets[i]!;
        p.trail.push(p.x, p.y);
        if (p.trail.length > 28) p.trail.splice(0, 2);
        p.x += p.vx;
        p.y += p.vy;
        p.vy += GRAVITY;
        if (p.left % 2) spit(p.x, p.y + 4);
        if (--p.left > 0) continue;
        rockets.splice(i, 1);
        burst(p);
      }
      const more: Star[] = [];
      stars = stars.filter((s) => {
        if (s.age % 3 === 0) {
          s.trail.push(s.x, s.y);
          if (s.trail.length > s.keep) s.trail.splice(0, 2);
        }
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        if (++s.age <= s.life) return true;
        for (let k = s.bursts ? 7 : 0; k--;) {
          const a = r() * TAU;
          const v = (0.8 + r() * 1.3) * size ** 0.6;
          more.push(
            star(s.x, s.y, {
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              drag: 0.95,
              gravity: 0.03,
              life: 30 + r() * 18,
              keep: 16,
              flickers: true,
            }),
          );
        }
        return false;
      });
      stars.push(...more);
      flares = flares.filter((f) => (f.age += dt * 1.6) < 1);
    },
    /** Soft light on the page. It comes and goes slowly, so nothing flashes. */
    light(air: CanvasRenderingContext2D) {
      for (const f of flares)
        glow(
          air,
          f.x,
          f.y,
          80 * size,
          dark ? [255, 186, 92] : [255, 214, 128],
          smooth(0, 0.06, f.age) * (1 - f.age) ** 1.6 * (dark ? 0.42 : 0.62),
        );
    },
    draw(c: CanvasRenderingContext2D) {
      for (const p of rockets) {
        const T = p.trail;
        for (let j = 2; j < T.length; j += 2) {
          const u = j / T.length;
          c.strokeStyle = rgba(GOLD[1]!, u * 0.9);
          c.lineWidth = 0.6 + u * 2.2;
          c.beginPath();
          c.moveTo(T[j - 2]!, T[j - 1]!);
          c.lineTo(T[j]!, T[j + 1]!);
          c.stroke();
        }
        glow(c, p.x, p.y, 10, GOLD[0]!, 0.9);
      }
      if (!stars.length) return;
      const lines: number[][] = Array.from({ length: LEVELS * 3 }, () => []);
      const tips: number[][] = [[], [], [], []];
      for (const s of stars) {
        const k = 1 - s.age / s.life;
        const off =
          s.flickers && k < 0.45 && hash2(s.age >> 2, (s.life * 97) | 0) < 0.4;
        const alpha = Math.min(1, k * 1.5) ** 1.2 * (off ? 0.2 : 1);
        const heat = k > 0.72 ? 0 : k > 0.34 ? 1 : 2;
        const T = s.trail;
        const n = T.length / 2;
        for (let j = 1; j <= n; j++) {
          const v = alpha * (j / n) ** 1.1;
          if (v < 0.05) continue;
          lines[heat * LEVELS + Math.min(LEVELS - 1, (v * LEVELS) | 0)]!.push(
            T[j * 2 - 2]!,
            T[j * 2 - 1]!,
            j < n ? T[j * 2]! : s.x,
            j < n ? T[j * 2 + 1]! : s.y,
          );
        }
        if (alpha > 0.05)
          tips[Math.min(3, (alpha * 4) | 0)]!.push(
            s.x,
            s.y,
            s.size * (0.42 + 0.34 * k),
          );
      }
      lines.forEach((q, i) => {
        if (!q.length) return;
        const u = ((i % LEVELS) + 0.6) / LEVELS;
        const color = GOLD[(i / LEVELS) | 0]!;
        c.beginPath();
        for (let j = 0; j < q.length; j += 4) {
          c.moveTo(q[j]!, q[j + 1]!);
          c.lineTo(q[j + 2]!, q[j + 3]!);
        }
        if (dark && u > 0.3) {
          c.strokeStyle = rgba(color, u * 0.24);
          c.lineWidth = 5;
          c.stroke();
        }
        c.strokeStyle = rgba(color, u * 0.94);
        c.lineWidth = dark ? 0.6 + u * 1.4 : 0.8 + u * 1.7;
        c.stroke();
      });
      tips.forEach((q, i) => {
        if (!q.length) return;
        c.fillStyle = rgba(
          dark ? [255, 253, 236] : [236, 150, 6],
          (i + 0.8) / 4,
        );
        c.beginPath();
        for (let j = 0; j < q.length; j += 3) {
          c.moveTo(q[j]! + q[j + 2]!, q[j + 1]!);
          c.arc(q[j]!, q[j + 1]!, q[j + 2]!, 0, TAU);
        }
        c.fill();
      });
    },
  };
}
