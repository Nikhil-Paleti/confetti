// Thanksgiving. Heaps of maple leaves along the bottom. Now and then a whirlwind
// takes them up in a spinning column and lets them rain down again. The mouse
// plows through the heap, and a click calls the whirlwind over.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  smooth,
  mix,
  seeded,
  noise,
  shade,
  rgba,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** Half the outline of a maple leaf, from its stem to its tip. */
const MAPLE = [
  [0.03, 0],
  [0.16, -0.05],
  [0.34, -0.17],
  [0.35, -0.03],
  [0.5, 0],
  [0.41, 0.11],
  [0.6, 0.15],
  [0.8, 0.1],
  [0.79, 0.23],
  [1.02, 0.35],
  [0.82, 0.42],
  [0.8, 0.55],
  [0.6, 0.49],
  [0.31, 0.44],
  [0.35, 0.6],
  [0.5, 0.68],
  [0.36, 0.76],
  [0.35, 0.9],
  [0.2, 0.85],
  [0.12, 0.93],
  [0, 1.16],
] as const;
/** The colors of the leaves, in the middle and at the edge. */
const COLORS: [RGB, RGB][] = [
  [
    [232, 84, 20],
    [186, 24, 18],
  ],
  [
    [250, 160, 26],
    [226, 78, 14],
  ],
  [
    [255, 204, 58],
    [236, 142, 16],
  ],
  [
    [212, 40, 26],
    [140, 12, 22],
  ],
  [
    [244, 126, 22],
    [198, 44, 14],
  ],
  [
    [214, 176, 60],
    [204, 92, 20],
  ],
  [
    [176, 84, 34],
    [122, 48, 22],
  ],
];

interface Leaf {
  x: number;
  y: number;
  /** Before or behind the middle of the whirlwind. */
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** How far it leans, turns in its own plane, and turns over. */
  th: number;
  om: number;
  ph: number;
  spin: number;
  ro: number;
  vr: number;
  s: number;
  art: number;
  down: boolean;
  /** How high the whirlwind takes it. */
  top: number;
  /** How flat it lies, and below 0 when it lies on its face. */
  flat: number;
  fall: number;
  lean?: number;
  /** Seconds in the air. */
  air: number;
}

interface Whirl {
  x: number;
  x0: number;
  t: number;
  T: number;
  /** How strong it is, 0 to 1. */
  k: number;
  /** Whether it follows the mouse. */
  lead: boolean;
}

export function leaves(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(1125);
  const mid = W < 1000;
  const side = mid ? W / 2 : (W - 660) / 2;
  // Leaves: outline, veins, color that runs from the ribs out to the edge
  const leafArt = (
    kind: number,
    colors: [RGB, RGB],
    seed: number,
    back: boolean,
  ) => {
    const R = phone ? 17 : 25;
    const q = seeded(seed);
    const s = S.canvas(R * 2.7, R * 3, 2);
    const c = s.c;
    c.translate(R * 1.35, R * 2.1);
    c.scale(R, -R);
    const [a, b] = colors.map((color) =>
      back ? mix(color, [226, 196, 150], 0.42) : color,
    ) as [RGB, RGB];
    const lop = 0.92 + q() * 0.16;
    const path = () => {
      c.beginPath();
      if (kind === 0) {
        const P = [
          ...MAPLE.map(([x, y]) => [x * lop, y] as const),
          ...MAPLE.slice(0, -1)
            .reverse()
            .map(([x, y]) => [-x / lop, y] as const),
        ];
        P.forEach(([x, y], i) => {
          if (!i) return c.moveTo(x, y);
          const [u, v] = P[i - 1]!;
          const mx = (x + u) / 2;
          const my = (y + v) / 2;
          const k = 0.1;
          c.quadraticCurveTo(mx * (1 - k), my * (1 - k) + 0.34 * k, x, y);
        });
      } else {
        c.moveTo(0, 0);
        c.bezierCurveTo(0.72, 0.1, 0.62, 0.78, 0, 1.3);
        c.bezierCurveTo(-0.6, 0.8, -0.7, 0.12, 0, 0);
      }
      c.closePath();
    };
    c.save();
    c.shadowColor = dark ? "rgba(0,0,0,.6)" : "rgba(70,24,4,.42)";
    c.shadowBlur = R * 0.26;
    c.shadowOffsetY = R * 0.1;
    path();
    c.fillStyle = rgba(b);
    c.fill();
    c.restore();
    c.lineCap = "round";
    c.strokeStyle = rgba(mix(b, [90, 40, 20], 0.5));
    c.lineWidth = 0.05;
    c.beginPath();
    c.moveTo(0, 0.02);
    c.quadraticCurveTo(0.03, -0.35, (q() - 0.5) * 0.4, -0.66);
    c.stroke();
    c.save();
    path();
    c.clip();
    c.fillStyle = shade(
      c.createRadialGradient(0, 0.22, 0.05, 0, 0.3, 1),
      [0, rgba(mix(a, [255, 214, 90], back ? 0.1 : 0.35))],
      [0.45, rgba(a)],
      [1, rgba(b)],
    );
    c.fillRect(-1.3, -0.5, 2.6, 2);
    for (let i = 0; i < 26; i++) {
      const x = (q() - 0.5) * 2;
      const y = q() * 1.3 - 0.15;
      const d = 0.05 + q() * 0.22;
      const m = c.createRadialGradient(x, y, 0, x, y, d);
      const k: RGB = q() < 0.5 ? [90, 20, 10] : [255, 210, 110];
      m.addColorStop(0, rgba(k, 0.2));
      m.addColorStop(1, rgba(k, 0));
      c.fillStyle = m;
      c.fillRect(-1.3, -0.5, 2.6, 2);
    }
    // Ribs, with the leaf folding a little along each
    const ribs =
      kind === 0
        ? ([
            [0, 1.12],
            [0.94, 0.36],
            [-0.94, 0.36],
            [0.32, -0.14],
            [-0.32, -0.14],
          ] as const)
        : ([[0, 1.24]] as const);
    for (const [x, y] of ribs) {
      const L = Math.hypot(x, y);
      c.strokeStyle = "rgba(70,12,4,.24)";
      c.lineWidth = 0.07;
      c.beginPath();
      c.moveTo(0.02, 0);
      c.lineTo(x + 0.02, y - 0.02);
      c.stroke();
      c.strokeStyle = rgba(mix(a, [255, 236, 170], back ? 0.75 : 0.5), 0.95);
      c.lineWidth = 0.034;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(x, y);
      c.stroke();
      c.lineWidth = 0.015;
      const n = kind === 0 ? 4 : 7;
      for (let i = 1; i <= n; i++) {
        const t = (i / (n + 0.6)) * 0.86;
        const l = L * 0.3 * (1.1 - t * 0.6) * (kind ? 0.95 : 1);
        for (const sgn of [-1, 1]) {
          const an = Math.atan2(y, x) + sgn * 0.72;
          c.beginPath();
          c.moveTo(x * t, y * t);
          c.quadraticCurveTo(
            x * t + Math.cos(an) * l * 0.5,
            y * t + Math.sin(an) * l * 0.5,
            x * t + Math.cos(an - sgn * 0.2) * l,
            y * t + Math.sin(an - sgn * 0.2) * l,
          );
          c.stroke();
        }
      }
    }
    c.fillStyle = shade(
      c.createLinearGradient(-1, 0.9, 1, -0.2),
      [0, "rgba(255,240,200,.26)"],
      [0.5, "rgba(255,240,200,0)"],
      [1, "rgba(50,6,0,.3)"],
    );
    c.fillRect(-1.3, -0.5, 2.6, 2);
    path();
    c.strokeStyle = rgba(mix(b, [70, 14, 6], 0.55), 0.7);
    c.lineWidth = 0.05;
    c.stroke();
    c.restore();
    return { ...s, x: R * 1.35, y: R * 1.72 };
  };
  // The face and the back of each
  const art = Array.from({ length: 18 }, (_, i) => {
    const kind = i % 6 === 5 ? 1 : 0;
    const colors = COLORS[kind ? (i % 12 === 5 ? 2 : 5) : i % 7]!;
    return [false, true].map((back) => leafArt(kind, colors, 40 + i, back));
  });
  // The air: a breeze, gusts pushed by the mouse, and the whirlwind
  const TALL = phone ? 330 : Math.min(720, H * 0.86);
  const SZ = phone ? 0.45 : mid ? 0.6 : 1;
  let clock = 0;
  let next = 1.2;
  let turn = 0;
  let gust = 0;
  let calm = 4;
  let blow: { t: number; T: number; to: number } | undefined;
  let whirl: Whirl | undefined;
  let mouseX: number | undefined;
  const puffs: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    R: number;
    k: number;
  }[] = [];
  const wind = (x: number, y: number, z: number, top = 1) => {
    let u =
      (noise(clock * 0.24, x * 0.0014) - 0.45) * 50 +
      gust * (0.5 + noise(clock * 0.9, y * 0.004)) * 210;
    let v =
      (noise(x * 0.004, clock * 0.4 + 9) - 0.5) * 40 - Math.abs(gust) * 34;
    let w = 0;
    for (const p of puffs) {
      const dx = x - p.x;
      const dy = y - p.y;
      const e = Math.exp(-(dx * dx + dy * dy) / (p.R * p.R)) * p.k;
      u += p.vx * e;
      v += p.vy * e;
    }
    if (whirl) {
      const up = clamp((H - y) / TALL, 0, 1.2);
      const cx = whirl.x + Math.sin(clock * 1.7 - up * 3.4) * 30 * up * SZ;
      const rad = (16 + 92 * up ** 1.35) * SZ;
      const dx = x - cx;
      const d = Math.hypot(dx, z) + 1;
      const near =
        Math.exp(-((d / (rad * 2.1 + 26)) ** 4)) *
        whirl.k *
        smooth(top + 0.14, top - 0.2, up);
      const sp =
        (300 + 190 * (1 - up)) *
        SZ ** 0.5 *
        Math.min(1, d / (rad * 0.7)) *
        near;
      const pull = (d - rad) * 8.5 * near + 60 * near;
      u = u * (1 - near) - (z / d) * sp - (dx / d) * pull;
      w += (dx / d) * sp - (z / d) * pull;
      v = v * (1 - near) - (400 - 190 * up) * near;
    }
    return [u, v, w] as const;
  };
  // Leaves on the move
  const all: Leaf[] = [];
  const CW = 10;
  const cols = new Float32Array(Math.ceil(W / CW) + 2);
  const high = () => 0.16 + r() ** 0.8 * 0.92;
  const size = () => 0.72 + r() ** 2 * 0.6;
  const add = (x: number, more: Partial<Leaf> = {}): Leaf => {
    const p = {
      x,
      y: 0,
      z: (r() - 0.5) * 60,
      vx: 0,
      vy: 0,
      vz: 0,
      th: (r() - 0.5) * 1.2,
      om: (r() - 0.5) * 4,
      ph: r() * TAU,
      spin: (r() - 0.5) * 2.4,
      ro: r() * TAU,
      vr: (r() - 0.5) * 3,
      s: size(),
      art: (r() * art.length) | 0,
      down: false,
      top: high(),
      flat: 0.55 + r() * 0.4,
      fall: 0,
      air: 0,
      ...more,
    };
    all.push(p);
    return p;
  };
  // Under the text the leaves lie thin and low, so that the last line can be read
  const low = (x: number) =>
    mid
      ? phone
        ? 0
        : 0.6
      : smooth(side + 20, side + 110, x) *
        smooth(W - side - 20, W - side - 110, x);
  const heapAt = (x: number) => {
    const e = phone
      ? Math.max(Math.exp(-((x / 74) ** 2)), Math.exp(-(((W - x) / 88) ** 2)))
      : Math.max(
          Math.exp(-((x / (side * 0.62)) ** 2)),
          Math.exp(-(((W - x) / (side * 0.72)) ** 2)),
        );
    return (phone ? 40 : mid ? 50 : 132) * e + (phone ? 2 : 3);
  };
  {
    let tries = 0;
    const TH = phone ? 3.4 : 4.4;
    const cap = phone ? 170 : mid ? 300 : Math.min(1000, 330 + side * 1.05);
    while (all.length < cap && tries++ < 20000) {
      const x = r() * W;
      const i = (x / CW) | 0;
      if (cols[i]! < heapAt(x) && r() > low(x) * 0.8) {
        const p = add(x, { down: true });
        const w = Math.max(1, Math.round(((phone ? 11 : 17) * p.s) / CW));
        for (
          let j = Math.max(0, i - w);
          j <= Math.min(cols.length - 1, i + w);
          j++
        )
          cols[j]! += TH * 0.62;
        p.y = H - cols[i]! + TH;
        p.th = (r() - 0.5) * 0.7;
      }
    }
  }
  const settle = () => {
    cols.fill(0);
    const TH = phone ? 2.1 : 2.7;
    for (const p of all)
      if (p.down) {
        const w = Math.max(1, Math.round(((phone ? 11 : 17) * p.s) / CW));
        const i = clamp((p.x / CW) | 0, 0, cols.length - 1);
        const a = Math.max(0, i - w);
        const b = Math.min(cols.length - 1, i + w);
        let sum = 0;
        for (let j = a; j <= b; j++) sum += cols[j]!;
        const h = sum / (b - a + 1);
        const to = H - h - 3 + low(p.x) * 13;
        const L = cols[a]!;
        const Q = cols[b]!;
        if (p.y < to - 0.5) {
          p.fall += 0.4;
          p.y = Math.min(to, p.y + p.fall);
        } else {
          p.fall = 0;
          p.y = lerp(p.y, to, 0.25);
        }
        const tilt = Math.atan2(L - Q, (b - a) * CW) * 0.8;
        p.lean ??= tilt + (r() - 0.5) * 0.6;
        p.th = lerp(p.th, p.lean, 0.12);
        if (Math.abs(L - Q) > (b - a) * CW * 0.95)
          p.x += Math.sign(L - Q) * 0.7;
        for (let j = a; j <= b; j++) cols[j]! += TH;
      }
  };
  const sign = makeBoard(S, "Happy Thanksgiving!", {
    x: phone ? 14 : W * 0.93 - 150,
    post: phone ? 74 : mid ? 104 : 178,
    tilt: 2,
    board: [112, 52, 24],
    edge: [222, 150, 66],
    ink: "#ffeccb",
  });
  // Leaning, turned in its own plane by `ph`, and turned over by `k`
  const drawLeaf = (
    c: CanvasRenderingContext2D,
    page: DOMMatrix,
    p: Leaf,
    k: number,
    s: number,
  ) => {
    const side = art[p.art]![k < 0 ? 1 : 0]!;
    const { x, y, th, ph } = p;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    const cp = Math.cos(ph);
    const sp = Math.sin(ph);
    const kk = Math.sign(k || 1) * Math.max(0.17, Math.abs(k));
    const a = (ct * cp - st * kk * sp) * s;
    const b = (st * cp + ct * kk * sp) * s;
    const e = (-ct * sp - st * kk * cp) * s;
    const f = (-st * sp + ct * kk * cp) * s;
    c.setTransform(a * D, b * D, e * D, f * D, x * D + page.e, y * D + page.f);
    c.drawImage(side.el, -side.x, -side.y, side.w, side.h);
  };
  const homeL = phone ? 34 : mid ? 48 : side * 0.48;
  const homeR = phone ? W - 40 : mid ? W - 52 : W - side * 0.42;
  const D = S.dpr;
  let shed = 1;
  const spot = () => {
    const u = r();
    return mid ? r() * W : u < 0.5 ? r() * (side - 50) : W - r() * (side - 50);
  };
  const loosen = () => {
    const x = spot();
    add(x, { y: -50, z: (r() - 0.5) * 80, vy: 40 });
  };
  const most = all.length + (phone ? 30 : 70);
  const lift = (p: Leaf, vx: number, vy: number) => {
    p.down = false;
    p.vx = vx;
    p.vy = vy;
    p.vz = (r() - 0.5) * 160;
    p.om = (r() - 0.5) * 14;
    p.vr = (r() - 0.5) * 9;
    p.lean = undefined;
    p.air = 0;
    p.top = high();
  };
  return {
    close: sign.close,
    step(dt) {
      clock += dt;
      if ((calm -= dt) < 0) {
        calm = 7 + r() * 8;
        blow = { t: 0, T: 2.6 + r() * 1.6, to: r() < 0.65 ? -1 : 1 };
      }
      if (blow) {
        blow.t += dt;
        gust = blow.to * Math.sin(Math.PI * clamp(blow.t / blow.T)) ** 2 * 0.7;
        if (blow.t > blow.T) {
          blow = undefined;
          gust = 0;
        }
      }
      for (let i = puffs.length; i--;) {
        const p = puffs[i]!;
        p.k -= dt * 1.7;
        p.x += p.vx * dt * 0.4;
        p.y += p.vy * dt * 0.4;
        p.R += 60 * dt;
        if (p.k <= 0) puffs.splice(i, 1);
      }
      if (!whirl && (next -= dt) < 0) {
        next = 9 + r() * 7;
        turn ^= 1;
        whirl = {
          x: turn ? homeL : homeR,
          x0: turn ? homeL : homeR,
          t: 0,
          T: 7.5,
          k: 0,
          lead: false,
        };
      }
      if (whirl) {
        whirl.t += dt;
        whirl.k =
          smooth(0, 0.5, whirl.t) * smooth(whirl.T, whirl.T - 1.1, whirl.t);
        const to =
          mouseX !== undefined && whirl.lead
            ? mouseX
            : whirl.x0 + Math.sin(clock * 0.8) * 34 * SZ;
        whirl.x +=
          clamp(to - whirl.x, -1, 1) *
          Math.min(260, Math.abs(to - whirl.x) * 1.6) *
          dt;
        let flying = all.length;
        for (const p of all) if (p.down) flying--;
        if (whirl.t > whirl.T) whirl = undefined;
        else
          for (const p of all)
            if (p.down) {
              const dx = Math.abs(p.x - whirl.x);
              if (
                dx < 190 * SZ &&
                flying < (phone ? 70 : 240) &&
                r() < whirl.k * dt * 3.4 * Math.exp(-((dx / (100 * SZ)) ** 2))
              ) {
                flying++;
                lift(p, (r() - 0.5) * 80, -160 - r() * 160);
              }
            }
      }
      if ((shed -= dt * (1 + Math.abs(gust) * 5)) < 0) {
        shed = (phone ? 1.5 : 0.5) + r() * (phone ? 1.4 : 0.7);
        if (all.length < most) loosen();
      }
      // A flat plate in moving air: it slides along its own plane easily, and
      // across it hardly at all
      for (let i = all.length; i--;) {
        const p = all[i]!;
        if (p.down) continue;
        p.air += dt;
        const [u, v, w] = wind(p.x, p.y, p.z, p.top);
        const ct = Math.cos(p.th);
        const st = Math.sin(p.th);
        const rx = p.vx - u;
        const ry = p.vy - v;
        const along = rx * ct + ry * st;
        const across = -rx * st + ry * ct;
        const V = Math.hypot(rx, ry) + 1e-3;
        const fa = -along * 0.55;
        const fc = -across * (3.4 + Math.abs(across) * 0.012);
        const li = clamp(along * across * 0.011, -260, 260) * -1;
        p.vx += (fa * ct - fc * st + li * -st * 0.6) * dt;
        p.vy += (fa * st + fc * ct + li * ct * 0.6 + 330) * dt;
        p.om +=
          (-p.om * 1.9 -
            (((along * across) / (V + 40)) * 0.16) / p.s +
            (noise(clock * 1.1, p.ph * 3) - 0.5) * 9) *
          dt;
        p.om = clamp(p.om, -11, 11);
        p.vz += ((w - p.vz) * 2.2 - (w ? 0 : p.z * 0.5)) * dt;
        p.ro += p.vr * dt;
        p.vr += (-p.vr * 0.5 + (noise(p.ph * 5, clock * 0.8) - 0.5) * 9) * dt;
        p.ph += p.spin * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.th += p.om * dt;
        if (p.x < -60 || p.x > W + 60) {
          p.x = p.x < 0 ? -58 : W + 58;
          p.vx *= -0.3;
        }
        if (
          p.y > H - cols[clamp((p.x / CW) | 0, 0, cols.length - 1)]! - 4 &&
          p.vy > -10 &&
          p.air > 0.12
        ) {
          if (p.x < 0 || p.x > W) {
            all.splice(i, 1);
            continue;
          }
          p.down = true;
          p.fall = 0;
          p.th = Math.atan2(Math.sin(p.th), Math.cos(p.th));
          if (Math.abs(p.th) > 1.57) p.th -= Math.PI * Math.sign(p.th);
          p.flat = (Math.cos(p.ro) < 0 ? -1 : 1) * (0.5 + r() * 0.42);
          all.splice(i, 1);
          all.push(p);
        }
      }
      settle();
      if (all.length > most) {
        const i = all.findIndex((p) => p.down);
        if (i >= 0) all.splice(i, 1);
      }
    },
    move(x, y, px, py) {
      mouseX = x;
      const vx = (x - px) * 34;
      const vy = (y - py) * 34;
      const sp = Math.hypot(vx, vy);
      if (sp < 60) return;
      const k = Math.min(1, 620 / sp);
      puffs.push({ x, y, vx: vx * k, vy: vy * k, R: 62, k: 0.9 });
      if (puffs.length > 14) puffs.shift();
      const R = phone ? 40 : 58;
      for (const p of all)
        if (p.down) {
          const dx = p.x - x;
          const dy = p.y - y;
          const d = Math.hypot(dx, dy);
          if (d < R && r() < 0.6 * (1.2 - d / R))
            lift(
              p,
              vx * k * (0.35 + r() * 0.5),
              -60 - r() * 190 + Math.min(0, vy * k * 0.5),
            );
        }
    },
    down(x, y) {
      mouseX = x;
      whirl = { x, x0: x, t: 0, T: 7, k: 0, lead: !phone };
      next = 9 + r() * 6;
    },
    pose() {
      next = 0;
      for (let i = 0; i < 300; i++) this.step(1 / 60, 0);
    },
    draw(c, air) {
      // Low sun through the leaves
      if (!phone) {
        const sun = dark ? "150,70,18" : "255,226,164";
        air.fillStyle = shade(
          air.createRadialGradient(
            W * 0.98,
            -40,
            20,
            W * 0.98,
            -40,
            side * 1.5,
          ),
          [0, `rgba(${sun},${dark ? 0.34 : 0.7})`],
          [1, `rgba(${sun},0)`],
        );
        air.fillRect(W - side * 1.6, 0, side * 1.6, side * 1.6);
      }
      const page = c.getTransform();
      const fly = (p: Leaf) =>
        drawLeaf(
          c,
          page,
          p,
          Math.cos(p.ro) * 0.86 + 0.12,
          p.s * (1 + clamp(p.z, -260, 260) * 0.0013),
        );
      c.save();
      for (const p of all) if (!p.down && p.z < 0) fly(p);
      for (const p of all) if (!p.down && p.z >= 0) fly(p);
      c.setTransform(page);
      sign.draw(c);
      for (const p of all) if (p.down) drawLeaf(c, page, p, p.flat, p.s);
      // The board stays readable even when the heap grows around it
      c.setTransform(page);
      c.beginPath();
      c.rect(sign.x - 14, sign.y - 22, sign.w + 34, sign.h + 32);
      c.clip();
      sign.draw(c);
      c.restore();
    },
  };
}
