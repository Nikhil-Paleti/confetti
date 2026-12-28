// Spring. A cherry branch grows in from the side while you read, and blooms.
// Click anywhere and it sends a new twig that way. Brush the blossoms and
// their petals come off, drift down, and gather along the bottom.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  smooth,
  mix,
  seeded,
  hash2,
  noise,
  shade,
  rgba,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** A stretch of branch that grows out of another. */
interface Limb {
  /** What it grows out of, and where on it. */
  parent?: Limb;
  at: number;
  angle: number;
  /** How many pieces it has, and how much each one turns. */
  n: number;
  turns: number[];
  /** Its width at the start and at the tip. */
  w: number;
  tip: number;
  start: number;
  duration: number;
  /** How much of it has grown, 0 to 1. */
  grown: number;
  /** How far it is bent, how fast that changes, and how stiff it is. */
  a: number;
  va: number;
  k: number;
  /** Where each piece is, and which way it points. */
  x: Float32Array;
  y: Float32Array;
  d: Float32Array;
  seed: number;
  /** Whether a click made it. */
  asked: boolean;
}

interface Bloom {
  limb: Limb;
  i: number;
  a: number;
  len: number;
  /** How far open it is, how far it will open, and how big it is. */
  o: number;
  full: number;
  size: number;
  tilt: number;
  rot: number;
  scale: number;
  /** When it starts to grow. */
  wait: number;
  sway: number;
  x: number;
  y: number;
  /** Where its stem starts, and which way it hangs. */
  ax: number;
  ay: number;
  dir: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  /** How far it has turned over. */
  b: number;
  vb: number;
  s: number;
  kind: number;
  /** Whether it lies on the sign. */
  onSign: boolean;
  /** How far above the bottom it comes to rest. */
  lift?: number;
}

export function branch(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(320);
  const mid = W < 1180;
  const FR = phone ? 11.5 : 16.5;
  // One blossom, built as five curved petals in three dimensions and lit from the upper left.
  const petalPt = (
    u: number,
    v: number,
    o: number,
    az: number,
    tilt: number,
  ) => {
    const len =
      u * (1 - 0.15 * Math.exp(-((v / 0.2) ** 2)) * u ** 6 - 0.2 * v ** 4);
    const th = lerp(0.12, 1.36, o) + u * u * 0.3 * o - (1 - o) * u * 0.35;
    const wide =
      0.6 *
      Math.sin(Math.min(1, 0.1 + u * 0.98) * Math.PI * 0.74) *
      (0.62 + 0.38 * o);
    const out = 0.07 + len * Math.sin(th);
    const up = len * Math.cos(th) + v * v * 0.12 * u;
    const s = v * wide;
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const x = out * ca - s * sa;
    const y = out * sa + s * ca;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    return [x, y * ct - up * st, y * st + up * ct] as const;
  };
  const flower = (R: number, o: number, tilt: number, seed: number) => {
    const s = S.canvas(R * 3, R * 3);
    const c = s.c;
    const q = seeded(seed);
    const quads: {
      z: number;
      P: ReturnType<typeof petalPt>[];
      u: number;
      v: number;
      lit: number;
      back: boolean;
    }[] = [];
    const NU = 9;
    const NV = 8;
    c.translate(R * 1.5, R * 1.5 + Math.sin(tilt) * R * 0.35);
    // The cup that holds it, and its stem end
    const cup = petalPt(0, 0, o, 0, tilt);
    c.fillStyle = "#8c2c44";
    c.beginPath();
    c.ellipse(
      0,
      Math.sin(tilt) * R * 0.1,
      R * 0.13,
      R * (0.1 + Math.sin(tilt) * 0.2),
      0,
      0,
      TAU,
    );
    c.fill();
    for (let k = 0; k < 5; k++) {
      const az = (k / 5) * TAU + q() * 0.12;
      const oo = clamp(o * (0.92 + q() * 0.12));
      for (let i = 0; i < NU; i++)
        for (let j = 0; j < NV; j++) {
          const u0 = i / NU;
          const u1 = (i + 1) / NU;
          const v0 = (j / NV) * 2 - 1;
          const v1 = ((j + 1) / NV) * 2 - 1;
          const P = [
            petalPt(u0, v0, oo, az, tilt),
            petalPt(u1, v0, oo, az, tilt),
            petalPt(u1, v1, oo, az, tilt),
            petalPt(u0, v1, oo, az, tilt),
          ] as const;
          // Which way this bit of petal faces, from its two diagonals
          const side = (d: 0 | 1 | 2) => P[1][d] - P[0][d] + P[2][d] - P[3][d];
          const along = (d: 0 | 1 | 2) => P[3][d] - P[0][d] + P[2][d] - P[1][d];
          const nx = side(1) * along(2) - side(2) * along(1);
          const ny = side(2) * along(0) - side(0) * along(2);
          const nz = side(0) * along(1) - side(1) * along(0);
          const back = nz < 0;
          const l = (Math.hypot(nx, ny, nz) || 1) * (back ? -1 : 1);
          quads.push({
            z: P.reduce((e, p) => e + p[2], 0) + (k % 2) * 0.02,
            P: [...P],
            u: (u0 + u1) / 2,
            v: (v0 + v1) / 2,
            lit: (-0.5 * nx - 0.62 * ny + 0.6 * nz) / l,
            back,
          });
        }
    }
    quads.sort((a, b) => a.z - b.z);
    for (const e of quads) {
      const { u, v } = e;
      const deep = Math.exp(-((u / 0.24) ** 2));
      const rim = smooth(0.62, 1, Math.max(Math.abs(v) * 0.9, u));
      let col: RGB = mix(
        [255, 214, 226],
        [240, 120, 160],
        deep * 0.85 + rim * 0.36 + (1 - o) * 0.5 + (e.back ? 0.22 : 0),
      );
      col = mix(col, [214, 74, 122], 0.05 + 0.05 * Math.cos(v * 26) * (1 - u));
      const l = e.lit;
      col =
        l > 0.45
          ? mix(col, [255, 255, 255], (l - 0.45) * 0.75)
          : mix(col, [148, 34, 92], (0.45 - l) * 0.42);
      c.fillStyle = c.strokeStyle = rgba(col);
      c.lineWidth = 0.5;
      c.beginPath();
      e.P.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0] * R, p[1] * R));
      c.closePath();
      c.fill();
      c.stroke();
    }
    if (o > 0.45 && tilt < 1.25) {
      // stamens
      const k = smooth(0.45, 0.9, o);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      for (let i = 0; i < 17; i++) {
        const az = i * 2.4;
        const th = 0.18 + q() * 0.5;
        const L = (0.34 + q() * 0.16) * k;
        const x = L * Math.sin(th) * Math.cos(az);
        const y0 = L * Math.sin(th) * Math.sin(az);
        const up = L * Math.cos(th);
        const y = y0 * ct - up * st;
        c.strokeStyle = "rgba(214,84,124,.75)";
        c.lineWidth = R * 0.028;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(x * R, y * R);
        c.stroke();
        c.fillStyle = i % 3 ? "#e9a63a" : "#a8621c";
        c.beginPath();
        c.arc(x * R, y * R, R * 0.047, 0, TAU);
        c.fill();
      }
    }
    return s;
  };
  const TILTS = [0.15, 0.62, 1.05, 1.42];
  const STEPS = 12;
  const art = TILTS.map((t, i) =>
    Array.from({ length: STEPS }, (_, k) =>
      flower(FR, (k / (STEPS - 1)) ** 0.9 * (i === 3 ? 0.8 : 1), t, 5 + i),
    ),
  );
  const petalArt = [0, 1, 2].map((n) => {
    const R = FR * 0.95;
    const s = S.canvas(R * 1.5, R * 1.5);
    const c = s.c;
    c.translate(R * 0.75, R * 1.3);
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, 0, -R * 1.1),
      [0, "#ee7fa6"],
      [0.35, "#ffc9d9"],
      [1, ["#ffe3eb", "#ffd3e0", "#f9b7cb"][n]!],
    );
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(
      -R * 0.22,
      -R * 0.2,
      -R * 0.62,
      -R * 0.62,
      -R * 0.4,
      -R * 1.02,
    );
    c.quadraticCurveTo(-R * 0.18, -R * 1.22, 0, -R * 0.96);
    c.quadraticCurveTo(R * 0.18, -R * 1.22, R * 0.4, -R * 1.02);
    c.bezierCurveTo(R * 0.62, -R * 0.62, R * 0.22, -R * 0.2, 0, 0);
    c.fill();
    c.strokeStyle = "rgba(214,84,130,.22)";
    c.lineWidth = 0.6;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(0, -R * 0.1);
      c.quadraticCurveTo(i * R * 0.13, -R * 0.5, i * R * 0.15, -R * 0.86);
      c.stroke();
    }
    return s;
  });
  // The branch: limbs hang on limbs. Each keeps its shape as turns, so it can
  // bend from the base.
  const limbs: Limb[] = [];
  const blooms: Bloom[] = [];
  const SEG = phone ? 7 : 11;
  let t0 = 0;
  const limb = (
    parent: Limb | undefined,
    at: number,
    angle: number,
    len: number,
    w: number,
    start: number,
    { curl = 0, asked = false } = {},
  ) => {
    const n = Math.max(4, Math.round(len / SEG));
    const turns: number[] = [];
    let bias = (r() - 0.5) * 0.03;
    for (let i = 0; i < n; i++) {
      if (i % 4 === 0) bias = (r() - 0.5) * 0.1;
      turns.push(
        bias +
          (r() - 0.5) * 0.09 +
          curl +
          (i % 5 === 4 ? (r() < 0.5 ? -1 : 1) * 0.17 : 0),
      );
    }
    const L: Limb = {
      parent,
      at,
      angle,
      n,
      turns,
      w,
      tip: Math.max(0.9, w * 0.32),
      start,
      duration: 0.5 + len / (phone ? 95 : 170),
      grown: 0,
      a: 0,
      va: 0,
      k: 26 + w * 26,
      x: new Float32Array(n + 1),
      y: new Float32Array(n + 1),
      d: new Float32Array(n + 1),
      seed: r() * 99,
      asked,
    };
    limbs.push(L);
    return L;
  };
  const cluster = (L: Limb, i: number, n: number, side: number, late = 0) => {
    for (let k = 0; k < n; k++) {
      const spread = n > 1 ? (k / (n - 1) - 0.5) * 2.1 : 0;
      blooms.push({
        limb: L,
        i,
        a: side * (1.05 + r() * 0.3) + spread * 0.9,
        len: FR * (0.75 + r() * 0.75),
        o: 0,
        size: 0,
        tilt: (r() * 3.4) | 0,
        rot: (r() - 0.5) * 1.2,
        scale: 0.84 + r() * 0.34,
        wait: L.start + L.duration * (i / L.n) + 0.35 + r() * 1.5 + late,
        sway: r() * TAU,
        full: r() < 0.86 ? 1 : 0.15 + r() * 0.4,
        x: 0,
        y: 0,
        ax: 0,
        ay: 0,
        dir: 0,
      });
    }
  };
  const dress = (L: Limb, dense: number, late: number) => {
    let side = r() < 0.5 ? -1 : 1;
    for (let i = 2; i < L.n; i += dense) {
      cluster(L, i, 2 + ((r() * 3) | 0), side, late);
      side = -side;
    }
    cluster(L, L.n, 3, 0.2, late);
  };
  const main = phone
    ? limb(undefined, 0, Math.PI + 0.3, 190, 6.5, 0)
    : limb(
        undefined,
        0,
        mid ? Math.PI + 0.24 : Math.PI - 0.42,
        mid ? 250 : clamp(W * 0.31, 250, 440),
        mid ? 9 : 13,
        0,
        { curl: mid ? 0.002 : 0.004 },
      );
  const [rootX, rootY] = phone
    ? ([W + 12, H - 96] as const)
    : mid
      ? ([W + 20, H - 170] as const)
      : ([W + 26, 24] as const);
  const kk = phone ? 1 : mid ? 1.35 : 1;
  const plan = mid
    ? ([
        [0.3, 0.75, 70, 3],
        [0.5, -0.7, 62, 2.6],
        [0.68, 0.6, 58, 2.4],
        [0.86, -0.5, 40, 2],
      ] as const)
    : ([
        [0.2, 0.72, 210, 6],
        [0.36, -0.85, 120, 4.6],
        [0.52, 0.7, 170, 5],
        [0.68, -0.75, 110, 3.8],
        [0.8, 0.62, 120, 3.4],
        [0.92, -0.5, 60, 2.6],
      ] as const);
  for (const [f, a, len, w] of plan) {
    const at = Math.round(main.n * f);
    const L = limb(
      main,
      at,
      a * (0.85 + r() * 0.3),
      len * kk,
      w * (mid && !phone ? 1.4 : 1),
      main.start + main.duration * f + 0.2,
      { curl: a > 0 ? -0.018 : 0.014 },
    );
    dress(L, phone ? 3 : 5, 0);
    if (len > 100)
      for (let k = 0; k < 2; k++) {
        const m = limb(
          L,
          Math.round(L.n * (0.35 + k * 0.3)),
          (k ? -1 : 1) * (0.6 + r() * 0.3),
          len * (0.36 + r() * 0.14),
          w * 0.5,
          L.start + L.duration * (0.4 + k * 0.3),
        );
        dress(m, 4, 0);
      }
  }
  dress(main, phone ? 5 : 8, 0.3);
  // Air, petals and the board
  const petals: Petal[] = [];
  const rest: Petal[] = [];
  const MAXREST = phone ? 70 : 170;
  let gust = 0;
  let drop = 3;
  let made = 0;
  const loose = (x: number, y: number, vx: number, vy: number) => {
    if (petals.length < 170)
      petals.push({
        x,
        y,
        vx,
        vy,
        a: r() * TAU,
        va: (r() - 0.5) * 3,
        b: r() * TAU,
        vb: 2 + r() * 3.4,
        s: 0.62 + r() * 0.4,
        kind: (r() * 3) | 0,
        onSign: false,
      });
  };
  const shed = (f: Bloom, vx = 0, vy = 0) => {
    if (f.o < 0.6) return;
    for (let i = 0; i < 5; i++)
      loose(
        f.x + (r() - 0.5) * FR,
        f.y + (r() - 0.5) * FR,
        vx + (r() - 0.5) * 50,
        vy + (r() - 0.6) * 40,
      );
    f.o = 0;
    f.size = 0;
    f.wait = t0 + 4 + r() * 5;
  };
  const board = makeBoard(S, "Happy Spring!", {
    x: phone ? 12 : mid ? 26 : W * 0.945 - 140,
    post: phone ? 22 : 34,
    tilt: -1.5,
    board: [168, 118, 78],
    edge: [206, 158, 112],
  });
  const place = () => {
    for (const L of limbs) {
      const { parent, at } = L;
      let x = parent ? parent.x[at]! : rootX;
      let y = parent ? parent.y[at]! : rootY;
      let d = (parent ? parent.d[at]! : 0) + L.angle;
      L.x[0] = x;
      L.y[0] = y;
      L.d[0] = d;
      const e = L.a / L.n;
      for (let i = 0; i < L.n; i++) {
        d += L.turns[i]! + e;
        x += Math.cos(d) * SEG;
        y += Math.sin(d) * SEG;
        L.x[i + 1] = x;
        L.y[i + 1] = y;
        L.d[i + 1] = d;
      }
    }
    for (const f of blooms) {
      const { limb: L, i } = f;
      const d = L.d[i]! + f.a;
      const dx = Math.cos(d);
      const dy = Math.sin(d) + 0.55;
      const l = Math.hypot(dx, dy) || 1;
      f.ax = L.x[i]!;
      f.ay = L.y[i]!;
      f.x = f.ax + (dx / l) * f.len * f.size;
      f.y = f.ay + (dy / l) * f.len * f.size;
      f.dir = Math.atan2(dy, dx);
    }
  };
  const seg = (
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
  ) => {
    const dx = bx - ax;
    const dy = by - ay;
    const u = clamp(
      ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1),
    );
    return Math.hypot(px - ax - dx * u, py - ay - dy * u);
  };
  place();
  return {
    close: board.close,
    step(dt) {
      t0 += dt;
      gust *= 0.985;
      const wind =
        Math.sin(t0 * 0.7) * 0.012 + noise(t0 * 0.35, 3) * 0.03 - 0.015;
      for (const L of limbs) {
        L.grown = clamp((t0 - L.start) / L.duration);
        const w =
          wind * (1 + 6 / (L.w + 1)) * 20 +
          Math.sin(t0 * 1.7 + L.seed) * 0.25 +
          gust * (0.6 + 4 / (L.w + 1));
        L.va += (-L.a * L.k + w - L.va * 3.2) * dt;
        L.a += L.va * dt;
      }
      for (const f of blooms) {
        if (t0 < f.wait || f.limb.grown < f.i / f.limb.n) continue;
        f.size = Math.min(1, f.size + dt * 1.1);
        if (f.size > 0.5) f.o = Math.min(f.full, f.o + dt * 0.62);
      }
      place();
      drop -= dt;
      if (drop < 0) {
        drop = 0.7 + r() * 1.7;
        const f = blooms[(r() * blooms.length) | 0]!;
        if (f.o > 0.9) {
          loose(f.x, f.y, -14, 6);
          if (r() < 0.2) shed(f);
        }
      }
      for (let i = petals.length; i--;) {
        // a petal slides the way its flat side leans
        const p = petals[i]!;
        p.b += p.vb * dt;
        p.a += p.va * dt;
        p.va += (r() - 0.5) * 6 * dt;
        const lean = Math.sin(p.b);
        const c = Math.cos(p.b);
        p.vx += (lean * 62 - 9 + gust * 60 - p.vx * 1.4) * dt;
        p.vy +=
          (58 - Math.abs(lean) * 26 - p.vy * (1.1 + Math.abs(c) * 0.9)) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const q =
          p.vy > 0 && Math.abs(p.x - board.cx) < board.w / 2 - 6
            ? board.page(p.x - board.cx + board.w / 2, 0).y - 2
            : 0;
        if (q && p.y > q && p.y < q + 5 && !p.onSign) {
          p.onSign = true;
          p.y = q;
          p.b = 0.4 + r() * 0.6;
          rest.push(p);
          petals.splice(i, 1);
          continue;
        }
        if (p.lift !== undefined && p.y > H - 4 - p.lift) {
          p.y = H - 3 - r() * 5;
          p.b = 0.3 + r() * 0.7;
          rest.push(p);
          petals.splice(i, 1);
          if (rest.length > MAXREST) rest.shift();
        } else if (p.x < -40 || p.x > W + 60) petals.splice(i, 1);
        p.lift ??= r() * 6;
      }
    },
    move(x, y, px, py) {
      const dx = x - px;
      const dy = y - py;
      const sp = Math.hypot(dx, dy);
      if (sp < 1) return;
      for (const f of blooms) {
        const d = seg(f.x, f.y, px, py, x, y);
        if (d < FR * 1.2) {
          const L = f.limb;
          L.va += clamp(
            (dx * -Math.sin(L.d[f.i]!) + dy * Math.cos(L.d[f.i]!)) * 0.012,
            -0.5,
            0.5,
          );
          if (r() < 0.05 + sp * 0.006) shed(f, dx * 3, dy * 3);
        }
      }
      for (const p of petals) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < 60) {
          p.vx += dx * 1.6 * (1 - d / 60);
          p.vy += dy * 1.6 * (1 - d / 60);
        }
      }
      for (let i = rest.length; i--;) {
        const p = rest[i]!;
        if (Math.hypot(p.x - x, p.y - y) < 46 && sp > 5) {
          rest.splice(i, 1);
          p.vx = dx * 5 + (r() - 0.5) * 60;
          p.vy = -60 - r() * 70 - Math.abs(dx) * 2;
          p.y -= 8;
          p.onSign = false;
          petals.push(p);
        }
      }
    },
    down(x, y) {
      // Which grown bit of branch is nearest? It sends a twig toward the click.
      let nearest = 1e9;
      let from: Limb | undefined;
      let i = 0;
      for (const L of limbs)
        for (let k = 2; k <= L.n * L.grown; k++) {
          const d =
            Math.hypot(L.x[k]! - x, L.y[k]! - y) +
            (L.w < 1.6 ? 60 : 0) +
            (L.asked ? 40 : 0);
          if (d < nearest) {
            nearest = d;
            from = L;
            i = k;
          }
        }
      if (!from) return;
      const dx = x - from.x[i]!;
      const dy = y - from.y[i]!;
      const far = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - from.d[i]!;
      gust = -0.25;
      if (made < (phone ? 8 : 16)) {
        made++;
        const n = limb(
          from,
          i,
          Math.atan2(Math.sin(a), Math.cos(a)),
          clamp(far, FR * 2.6, phone ? 110 : 230),
          clamp(far * 0.022, 1.7, 3.4),
          t0,
          { asked: true },
        );
        n.turns = n.turns.map((e) => e * 0.8);
        dress(n, 3, 0);
      } else
        for (const f of blooms)
          if (f.o < 0.5 && Math.hypot(f.x - x, f.y - y) < 160) f.wait = t0;
    },
    pose() {
      for (let i = 0; i < 60 * 9; i++) this.step(1 / 60, i / 60);
    },
    draw(c) {
      // Petals that have come to rest
      for (const p of rest) if (!p.onSign) petal(c, p);
      // Bark: a dark side, a lit side, and the short level marks of cherry bark
      const bark = (L: Limb) => {
        const m = L.n * L.grown;
        if (m < 0.2) return;
        const n = Math.ceil(m);
        const P: [
          x: number,
          y: number,
          nx: number,
          ny: number,
          half: number,
        ][] = [];
        const w = (i: number) => {
          const f = i / L.n;
          const grown = clamp((m - i) / 5 + 0.12);
          return (
            lerp(L.w, L.tip, f ** 0.8) *
            Math.min(1, grown) *
            0.5 *
            (1 + 0.12 * Math.sin(i * 1.9 + L.seed))
          );
        };
        for (let i = 0; i <= n; i++) {
          const f = i === n && n > m ? m - n + 1 : 1;
          const j = Math.max(0, i - 1);
          const x = lerp(L.x[j]!, L.x[i]!, f);
          const y = lerp(L.y[j]!, L.y[i]!, f);
          const d = L.d[i]!;
          const hw = w(Math.min(i, m));
          P.push([x, y, -Math.sin(d), Math.cos(d), hw]);
        }
        const shape = (lo: number, hi: number, color: string) => {
          c.fillStyle = color;
          c.beginPath();
          P.forEach(([x, y, nx, ny, h], i) =>
            c[i ? "lineTo" : "moveTo"](x + nx * h * lo, y + ny * h * lo),
          );
          for (let i = P.length; i--;) {
            const [x, y, nx, ny, h] = P[i]!;
            c.lineTo(x + nx * h * hi, y + ny * h * hi);
          }
          c.closePath();
          c.fill();
        };
        const up = P[Math.min(2, P.length - 1)]![3] > 0 ? -1 : 1; // which side faces the sky
        c.lineJoin = "round";
        shape(-1, 1, dark ? "#4b343a" : "#4a3035");
        shape(up * 0.95, up * 0.05, dark ? "#6f5157" : "#745057");
        shape(up * 0.86, up * 0.5, dark ? "#91717a" : "#9d7a80");
        if (L.w > 3)
          for (let i = 1; i < P.length; i++)
            for (let k = 0; k < 2; k++) {
              const h0 = hash2(i * 3.1 + k, L.seed);
              if (h0 < 0.35) continue;
              const [x, y, nx, ny, h] = P[i]!;
              const q = (h0 - 0.65) * 2.2;
              const x0 = x + ny * k * 5;
              const y0 = y - nx * k * 5;
              c.strokeStyle =
                h0 > 0.7 ? "rgba(214,184,178,.42)" : "rgba(30,14,18,.5)";
              c.lineWidth = 0.9;
              c.beginPath();
              c.moveTo(x0 + nx * h * (q - 0.4), y0 + ny * h * (q - 0.4));
              c.lineTo(x0 + nx * h * (q + 0.3), y0 + ny * h * (q + 0.3));
              c.stroke();
            }
      };
      c.save();
      c.shadowColor = dark ? "rgba(0,0,0,.5)" : "rgba(80,30,50,.18)";
      c.shadowBlur = 5 * S.dpr;
      c.shadowOffsetY = 4 * S.dpr;
      for (let i = limbs.length; i--;) bark(limbs[i]!);
      c.restore();
      // The board
      board.draw(c);
      for (const p of rest) if (p.onSign) petal(c, p);
      // Stems, then blossoms
      c.lineWidth = phone ? 1 : 1.35;
      c.strokeStyle = dark ? "#a35a63" : "#93505a";
      c.beginPath();
      for (const f of blooms)
        if (f.size > 0) {
          c.moveTo(f.ax, f.ay);
          c.quadraticCurveTo(
            f.ax + Math.cos(f.limb.d[f.i]! + f.a) * f.len * f.size * 0.6,
            f.ay + Math.sin(f.limb.d[f.i]! + f.a) * f.len * f.size * 0.6,
            f.x,
            f.y,
          );
        }
      c.stroke();
      for (const f of blooms)
        if (f.size > 0) {
          const k = f.o * (STEPS - 1);
          const i = k | 0;
          const s =
            FR *
            3 *
            f.scale *
            (0.35 + 0.3 * f.size + 0.35 * smooth(0, 0.6, f.o));
          const set = art[f.tilt]!;
          const turn = f.tilt > 0 ? f.dir + Math.PI / 2 : f.rot;
          c.save();
          c.translate(f.x, f.y);
          c.rotate(turn + Math.sin(t0 * 1.6 + f.sway) * 0.05);
          c.drawImage(set[i]!.el, -s / 2, -s / 2, s, s);
          if (k > i && i < STEPS - 1) {
            c.globalAlpha = k - i;
            c.drawImage(set[i + 1]!.el, -s / 2, -s / 2, s, s);
          }
          c.restore();
        }
      for (const p of petals) petal(c, p);
    },
  };
  function petal(c: CanvasRenderingContext2D, p: Petal) {
    const s = FR * 1.42 * p.s;
    const k = Math.cos(p.b);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.a);
    c.scale(1, Math.sign(k || 1) * Math.max(0.16, Math.abs(k)));
    c.drawImage(petalArt[p.kind]!.el, -s / 2, -s * 0.5, s, s);
    c.restore();
  }
}
