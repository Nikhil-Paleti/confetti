// Holi. Colored powder that behaves like powder: a small fluid simulation
// carries it, so it billows, curls round itself and mixes. The board starts
// white and keeps whatever lands on it.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  mix,
  seeded,
  hash2,
  fbm,
  shade,
  rgba,
  type RGB,
  type Stage,
  type Surface,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

export function powder(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(322);
  const INK: RGB[] = [
    [232, 24, 116],
    [255, 186, 12],
    [0, 172, 176],
    [255, 104, 26],
    [124, 58, 214],
    [70, 186, 62],
  ];
  const COL = dark ? INK.map((c) => mix(c, [255, 255, 255], 0.06)) : INK;
  // The air: velocity on a coarse grid, powder on one three times as fine.
  // A bigger window has bigger cells, so that it takes no longer to work out.
  const CELL = phone ? 9 : Math.max(11, Math.sqrt((W * H) / 13000));
  const nx = Math.ceil(W / CELL) + 2;
  const ny = Math.ceil(H / CELL) + 2;
  const N = nx * ny;
  const K = 3;
  const mx = nx * K;
  const my = ny * K;
  const M = mx * my;
  // Its speed across and down, each with a copy for the next step.
  let u = new Float32Array(N);
  let v = new Float32Array(N);
  let u2 = new Float32Array(N);
  let v2 = new Float32Array(N);
  // Pressure, what builds it up, and how fast the air turns.
  const pr = new Float32Array(N);
  const dv = new Float32Array(N);
  const cu = new Float32Array(N);
  const src = new Float32Array(N);
  // Red, green, blue and how much powder there is, for each cell.
  let dye = new Float32Array(M * 4);
  let dye2 = new Float32Array(M * 4);
  let alive = 0;
  // Which cells of the coarse grid have powder in them.
  const full = new Uint8Array(N);
  const near = new Uint8Array(N);
  const at = (f: Float32Array, x: number, y: number) => {
    x = clamp(x, 0, nx - 1.001);
    y = clamp(y, 0, ny - 1.001);
    const i = x | 0;
    const j = y | 0;
    const a = x - i;
    const b = y - j;
    const k = j * nx + i;
    return (
      (f[k]! * (1 - a) + f[k + 1]! * a) * (1 - b) +
      (f[k + nx]! * (1 - a) + f[k + nx + 1]! * a) * b
    );
  };
  // Swirls too small for the grid to make by itself, so a cloud breaks up
  // instead of rolling into one neat curl.
  const Q = 96;
  const eddyX = new Float32Array(Q * Q);
  const eddyY = new Float32Array(Q * Q);
  {
    const psi = new Float32Array(Q * Q);
    const w = Array.from({ length: 70 }, () => {
      const m = 5 + r() * 15;
      const a = r() * TAU;
      return [
        Math.round(Math.cos(a) * m),
        Math.round(Math.sin(a) * m),
        r() * TAU,
        1 / m,
      ] as const;
    });
    for (let j = 0; j < Q; j++)
      for (let i = 0; i < Q; i++) {
        let s = 0;
        for (const [a, b, f, k] of w)
          s += Math.sin(((a * i + b * j) / Q) * TAU + f) * k;
        psi[j * Q + i] = s;
      }
    for (let j = 0; j < Q; j++)
      for (let i = 0; i < Q; i++) {
        eddyX[j * Q + i] =
          psi[((j + 1) % Q) * Q + i]! - psi[((j + Q - 1) % Q) * Q + i]!;
        eddyY[j * Q + i] =
          psi[j * Q + ((i + Q - 1) % Q)]! - psi[j * Q + ((i + 1) % Q)]!;
      }
  }
  let tick = 0;
  const flow = (dt: number) => {
    tick += dt;
    const ox = (tick * 5) | 0;
    const oy = (tick * 3) | 0;
    // Carry the air along with itself
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        const x = i - (u[k]! * dt) / CELL;
        const y = j - (v[k]! * dt) / CELL;
        u2[k] = at(u, x, y) * 0.972;
        v2[k] = at(v, x, y) * 0.972;
      }
    [u, u2] = [u2, u];
    [v, v2] = [v2, v];
    // Powder is heavier than air, and swirls are kept from dying out
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        cu[k] = v[k + 1]! - v[k - 1]! - u[k + nx]! + u[k - nx]!;
      }
    for (let j = 2; j < ny - 2; j++)
      for (let i = 2; i < nx - 2; i++) {
        const k = j * nx + i;
        const gx = Math.abs(cu[k + 1]!) - Math.abs(cu[k - 1]!);
        const gy = Math.abs(cu[k + nx]!) - Math.abs(cu[k - nx]!);
        const l = Math.hypot(gx, gy) + 1e-3;
        const e = 1.6 * dt;
        u[k]! += (gy / l) * cu[k]! * e;
        v[k]! -= (gx / l) * cu[k]! * e;
        const q = dye[(j * K * mx + i * K) * 4 + 3]!;
        if (q > 0.01) {
          v[k]! += Math.min(q, 1.5) * 12 * dt;
          const f =
            (66 + 3.8 * Math.hypot(u[k]!, v[k]!)) *
            Math.min(1, q * 3) *
            dt *
            2.2;
          const n = ((j + oy) % Q) * Q + ((i + ox) % Q);
          u[k]! += eddyX[n]! * f;
          v[k]! += eddyY[n]! * f;
        }
      }
    // Air can't pile up: take out whatever would squeeze it
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        dv[k] = u[k + 1]! - u[k - 1]! + v[k + nx]! - v[k - nx]! - src[k]!;
        src[k]! *= 0.86;
        pr[k]! *= 0.8;
      }
    for (let q = 0; q < 14; q++)
      for (let j = 1; j < ny - 1; j++)
        for (let k = j * nx + 1, e = k + nx - 2; k < e; k++)
          pr[k] =
            (pr[k - 1]! + pr[k + 1]! + pr[k - nx]! + pr[k + nx]! - dv[k]!) *
            0.25;
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i;
        u[k]! -= (pr[k + 1]! - pr[k - 1]!) * 0.5;
        v[k]! -= (pr[k + nx]! - pr[k - nx]!) * 0.5;
      }
    // Carry the powder, only where it can get to in this step
    let fastest = 0;
    for (let k = 0; k < N; k++)
      fastest = Math.max(fastest, Math.abs(u[k]!), Math.abs(v[k]!));
    const reach = Math.ceil((fastest * dt) / CELL) + 1;
    near.fill(0);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (!full[j * nx + i]) continue;
        const from = Math.max(0, i - reach);
        const to = Math.min(nx, i + reach + 1);
        const end = Math.min(ny, j + reach + 1);
        for (let y = Math.max(0, j - reach); y < end; y++)
          near.fill(1, y * nx + from, y * nx + to);
      }
    full.fill(0);
    dye2.fill(0);
    const keep = Math.exp(-dt * 0.15);
    const s = (dt * K) / CELL;
    alive = 0;
    for (let j = 1; j < my - 1; j++)
      for (let i = 1; i < mx - 1; i++) {
        const cell = ((j / K) | 0) * nx + ((i / K) | 0);
        if (!near[cell]) {
          i += K - 1 - (i % K);
          continue;
        }
        const gx = i / K;
        const gy = j / K;
        const x = clamp(i - at(u, gx, gy) * s, 0.5, mx - 1.51);
        const y = clamp(j - at(v, gx, gy) * s, 0.5, my - 1.51);
        const a = x | 0;
        const b = y | 0;
        const fx = x - a;
        const fy = y - b;
        const k = (b * mx + a) * 4;
        const w0 = (1 - fx) * (1 - fy);
        const w1 = fx * (1 - fy);
        const w2 = (1 - fx) * fy;
        const w3 = fx * fy;
        const o = (j * mx + i) * 4;
        const d = mx * 4;
        for (let c = 0; c < 4; c++)
          dye2[o + c] =
            (dye[k + c]! * w0 +
              dye[k + 4 + c]! * w1 +
              dye[k + d + c]! * w2 +
              dye[k + d + 4 + c]! * w3) *
            keep;
        if (dye2[o + 3]! < 0.004)
          dye2[o] = dye2[o + 1] = dye2[o + 2] = dye2[o + 3] = 0;
        else {
          alive++;
          full[cell] = 1;
        }
      }
    [dye, dye2] = [dye2, dye];
  };
  const splat = (
    x: number,
    y: number,
    R: number,
    vx: number,
    vy: number,
    col: RGB,
    amt: number,
    grow = 0,
  ) => {
    const g = R / CELL;
    const cx = x / CELL;
    const cy = y / CELL;
    const G = Math.ceil(g * 2);
    for (let j = Math.max(1, (cy - G) | 0); j < Math.min(ny - 1, cy + G); j++)
      for (
        let i = Math.max(1, (cx - G) | 0);
        i < Math.min(nx - 1, cx + G);
        i++
      ) {
        const w = Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (g * g));
        u[j * nx + i]! += vx * w;
        v[j * nx + i]! += vy * w;
        src[j * nx + i]! += grow * w;
      }
    if (!amt) return;
    const gd = g * K * 0.8;
    const X = cx * K;
    const Y = cy * K;
    const D = Math.ceil(gd * 2);
    for (let j = Math.max(1, (Y - D) | 0); j < Math.min(my - 1, Y + D); j++)
      for (let i = Math.max(1, (X - D) | 0); i < Math.min(mx - 1, X + D); i++) {
        const w =
          Math.exp(-((i - X) ** 2 + (j - Y) ** 2) / (gd * gd)) *
          amt *
          clamp(
            fbm(i * 0.17 + x * 0.013, j * 0.17 + y * 0.011, 3) * 3.4 - 0.9,
            0,
            2,
          );
        const k = (j * mx + i) * 4;
        dye[k]! += col[0] * w;
        dye[k + 1]! += col[1] * w;
        dye[k + 2]! += col[2] * w;
        dye[k + 3]! += w;
        full[((j / K) | 0) * nx + ((i / K) | 0)] = 1;
      }
  };
  // Grains heavy enough to see. The same air carries them, and they settle.
  const grains: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    c: RGB;
    s: number;
    l: number;
    T: number;
  }[] = [];
  const grain = (x: number, y: number, vx: number, vy: number, c: RGB) => {
    if (grains.length < (phone ? 500 : 1100))
      grains.push({
        x,
        y,
        vx,
        vy,
        c,
        s: 0.5 + r() ** 3 * 1.7,
        l: 0,
        T: 2.5 + r() * 5,
      });
  };
  const CW = 3;
  const cols = Math.ceil(W / CW);
  const pile = new Float32Array(cols);
  const tint = new Float32Array(cols * 3);
  // Which color the mouse throws, and how far it has gone with it.
  let pick = 0;
  let sweep = 0;
  let idle = 2.2;
  let left = false;
  let poke = false;
  const handful = (
    x: number,
    y: number,
    a: number,
    power: number,
    col: RGB,
    big = 1,
  ) => {
    const n = phone ? 9 : 14;
    for (let i = 0; i < n; i++) {
      const b = a + (r() + r() - 1) * 0.75;
      const p = power * (0.35 + r() * 0.9);
      const d = r() * 26 * big;
      splat(
        x + Math.cos(b) * d,
        y + Math.sin(b) * d,
        (14 + r() * 24) * big,
        Math.cos(b) * p,
        Math.sin(b) * p,
        col,
        0.6 + r() * 0.6,
        38 + r() * 40,
      );
    }
    for (let i = 0; i < (phone ? 60 : 130); i++) {
      const b = a + (r() + r() - 1) * 0.9;
      const p = power * (0.2 + r() * 1.5);
      grain(
        x + (r() - 0.5) * 30,
        y + (r() - 0.5) * 30,
        Math.cos(b) * p,
        Math.sin(b) * p,
        col,
      );
    }
  };
  // Heaps of powder on the ground, as they stand at a stall.
  const base = H + 3;
  const sx = phone ? W - 158 : W * 0.945 - 176;
  const spots = phone
    ? ([
        [-14, 34, 4],
        [38, 27, 1],
        [92, 36, 0],
        [138, 29, 2],
      ] as const)
    : ([
        [-70, 46, 4],
        [2, 38, 1],
        [70, 52, 0],
        [142, 41, 2],
        [204, 49, 3],
      ] as const);
  const heaps = spots.map(([dx, R, color], i) => {
    const x = sx + dx;
    const h = R * 1.18;
    return {
      x,
      R,
      h,
      color,
      behind: i % 2 === 1,
      squash: 0,
      v: 0,
      art: paintHeap(x, R, h, INK[color]!),
    };
  });
  // The board, painted white, and what has landed on it.
  const sign = makeBoard(S, "Happy Holi!", {
    x: phone ? W - 26 : W * 0.945 - 58,
    post: phone ? 46 : 62,
    tilt: -2,
    board: [250, 248, 244],
    edge: [214, 206, 196],
    ink: "#33203f",
    size: 1.3,
    under: (c, w, h) => {
      c.fillStyle = "rgba(252,250,246,.62)";
      c.beginPath();
      c.roundRect(2, 2, w - 4, h - 4, 6.5);
      c.fill();
    },
    lip: "rgba(255,255,255,.8)",
    mark: [
      [96, 44, 120],
      [250, 248, 244],
    ],
  });
  const stain = S.canvas(sign.w, sign.h);
  let marks = 0;
  const colorAt = (x: number, y: number) => {
    const i = clamp(((x / CELL) * K) | 0, 1, mx - 2);
    const j = clamp(((y / CELL) * K) | 0, 1, my - 2);
    const k = (j * mx + i) * 4;
    const d = dye[k + 3]!;
    const color: RGB = [dye[k]! / d, dye[k + 1]! / d, dye[k + 2]! / d];
    return [d, color] as const;
  };
  const dab = (x: number, y: number, s: number, c: RGB, al: number) => {
    const g = stain.c;
    g.fillStyle = shade(
      g.createRadialGradient(x, y, 0, x, y, s),
      [0, rgba(c, al)],
      [0.5, rgba(c, al * 0.5)],
      [1, rgba(c, 0)],
    );
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.fill();
    marks++;
  };
  const speck = (() => {
    const s = S.canvas(256, 256, 1);
    const im = s.c.createImageData(256, 256);
    const q = seeded(4);
    for (let i = 0; i < im.data.length; i += 4)
      im.data[i + 3] = 150 * q() ** 2.6;
    s.c.putImageData(im, 0, 0);
    return s.el;
  })();
  const low = S.canvas(mx, my, 1);
  const img = low.c.createImageData(mx, my);
  const veil = S.canvas(W, H, 1);
  const haze = S.canvas(Math.ceil(mx / 9), Math.ceil(my / 9), 1);
  const grit = veil.c.createPattern(speck, "repeat")!;
  const overHeap = (x: number, y: number) =>
    heaps.find(
      (p) =>
        Math.abs(x - p.x) < p.R * 0.9 &&
        y > H - p.h &&
        y > H - p.h + Math.abs(x - p.x) * 0.8,
    );
  return {
    close: sign.close,
    hand: (x, y) => !!overHeap(x, y),
    step(dt) {
      idle -= dt;
      if (idle < 0) {
        idle = 7 + r() * 3;
        left = !left;
        const c = COL[(pick = (pick + 1) % 6)]!;
        const y = H * (0.45 + r() * 0.3);
        handful(
          left ? -10 : W + 10,
          y,
          left ? -0.45 : Math.PI + 0.45,
          phone ? 430 : 720,
          c,
          1.25,
        );
      }
      if (alive || grains.length || poke) {
        flow(dt);
        poke = false;
      }
      for (const p of heaps) {
        p.v += (-p.squash * 160 - p.v * 14) * dt;
        p.squash += p.v * dt;
      }
      for (let i = grains.length; i--;) {
        const g = grains[i]!;
        g.l += dt;
        const k = 2.6 * dt;
        g.vx += (at(u, g.x / CELL, g.y / CELL) - g.vx) * k;
        g.vy += (at(v, g.x / CELL, g.y / CELL) - g.vy) * k + 74 * g.s * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        const c = clamp((g.x / CW) | 0, 0, cols - 1);
        if (g.y > H - pile[c]!) {
          if (g.x > 0 && g.x < W) {
            const a = 0.5 * g.s;
            const h = pile[c]!;
            for (let q = 0; q < 3; q++)
              tint[c * 3 + q] = (tint[c * 3 + q]! * h + g.c[q]! * a) / (h + a);
            pile[c] = Math.min(13, h + a * 1.4);
          }
          grains.splice(i, 1);
          continue;
        }
        const l = sign.local(g.x, g.y);
        if (l && r() < 0.16) {
          dab(l.x, l.y, 1 + g.s * 1.6, g.c, 0.75);
          grains.splice(i, 1);
          continue;
        }
        if (g.l > g.T || g.x < -40 || g.x > W + 40) grains.splice(i, 1);
      }
      // Loose powder slides until it lies flat enough
      for (let i = 1; i < cols; i++) {
        const d = pile[i]! - pile[i - 1]!;
        if (Math.abs(d) > 1.1) {
          const m = d * 0.22;
          const a = d > 0 ? i : i - 1;
          const b = d > 0 ? i - 1 : i;
          const mm = Math.abs(m);
          for (let q = 0; q < 3; q++)
            tint[b * 3 + q] =
              (tint[b * 3 + q]! * pile[b]! + tint[a * 3 + q]! * mm) /
              (pile[b]! + mm);
          pile[a]! -= mm;
          pile[b]! += mm;
        }
      }
      for (let i = 0; i < 5; i++) {
        const lx = r() * sign.w;
        const ly = r() * sign.h;
        const p = sign.page(lx, ly);
        const [d, c] = colorAt(p.x, p.y);
        if (d > 0.1) dab(lx, ly, 3 + r() * 10, c, Math.min(0.3, d * 0.3));
      }
    },
    move(x, y, px, py) {
      const dx = x - px;
      const dy = y - py;
      const d = Math.hypot(dx, dy);
      if (d < 1) return;
      sweep += d;
      if (sweep > 520) {
        sweep = 0;
        pick = (pick + 1) % 6;
      }
      const n = Math.min(8, Math.ceil(d / 14));
      const sp = Math.min(26, d) / d;
      poke = true;
      idle = Math.max(idle, 4);
      for (let i = 1; i <= n; i++) {
        const q = i / n;
        splat(
          px + dx * q,
          py + dy * q,
          15,
          ((dx * sp * 7) / n) * 1.4,
          ((dy * sp * 7) / n) * 1.4,
          COL[pick]!,
          clamp(d / 40) * 0.75 + 0.05,
          3,
        );
      }
      for (let i = 0; i < Math.min(8, d / 7); i++)
        grain(
          x + (r() - 0.5) * 18,
          y + (r() - 0.5) * 18,
          dx * 6 * r() + (r() - 0.5) * 60,
          dy * 6 * r() + (r() - 0.5) * 60,
          COL[pick]!,
        );
    },
    down(x, y) {
      idle = 8;
      poke = true;
      const p = overHeap(x, y);
      if (p) {
        pick = p.color;
        sweep = -900;
        p.v = -5;
        handful(
          p.x,
          H - p.h * 0.7,
          -Math.PI / 2,
          phone ? 330 : 520,
          COL[p.color]!,
          1.1,
        );
        return;
      }
      pick = (pick + 1) % 6;
      sweep = 0;
      handful(
        x,
        y,
        -Math.PI / 2 + (r() - 0.5) * 1.2,
        phone ? 300 : 430,
        COL[pick]!,
      );
    },
    pose() {
      const throws = phone
        ? ([
            [-5, 0.6, -0.5, 0],
            [W + 5, 0.5, Math.PI + 0.4, 1],
            [W * 0.7, 0.93, -1.7, 2],
          ] as const)
        : ([
            [-5, 0.72, -0.62, 0],
            [W + 5, 0.55, Math.PI + 0.5, 1],
            [-5, 0.5, -0.3, 4],
            [W * 0.86, 0.95, -1.8, 2],
            [W * 0.1, 0.96, -1.2, 3],
          ] as const);
      idle = 99;
      throws.forEach(([x, y, a, c]) => {
        handful(x, H * y, a, phone ? 420 : 760, COL[c]!, 1.3);
        for (let q = 0; q < 16; q++) this.step(1 / 60, 0);
      });
      for (let q = 0; q < 34; q++) this.step(1 / 60, 0);
      idle = 6;
    },
    draw(c, air) {
      // The powder: how much there is decides how solid it looks, the mix decides the color.
      if (alive) {
        const d = img.data;
        const off = (mx * 4 + 3) * 4;
        const cap = dark ? 0.7 : 0.72;
        for (let k = 0, o = 0; k < M; k++, o += 4) {
          const q = dye[o + 3]!;
          if (q <= 0.004) {
            d[o + 3] = 0;
            continue;
          }
          const R = dye[o]! / q;
          const G = dye[o + 1]! / q;
          const B = dye[o + 2]! / q;
          const m = (R + G + B) / 3;
          const s = 1.25;
          const near = o > off ? dye[o - off + 3]! : 0;
          const l = clamp((q - near) * 0.42, -0.17, 0.42);
          const w = l > 0 ? l * 255 : 0;
          const e = l > 0 ? 1 - l : 1 + l;
          d[o] = (m + (R - m) * s) * e + w;
          d[o + 1] = (m + (G - m) * s) * e + w;
          d[o + 2] = (m + (B - m) * s) * e + w;
          d[o + 3] = 255 * cap * (1 - Math.exp(-q * (dark ? 2.6 : 1.7)));
        }
        low.c.putImageData(img, 0, 0);
        const g = veil.c;
        g.globalCompositeOperation = "copy";
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = "high";
        g.drawImage(
          low.el,
          (-CELL / K) * 0.5,
          (-CELL / K) * 0.5,
          (mx * CELL) / K,
          (my * CELL) / K,
        );
        const h = haze.c;
        h.globalCompositeOperation = "copy";
        h.imageSmoothingEnabled = true;
        h.imageSmoothingQuality = "high";
        h.drawImage(low.el, 0, 0, haze.w, haze.h);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.6;
        for (const [e, f] of [
          [0, 0],
          [7, -5],
          [-6, 7],
        ] as const) {
          g.drawImage(haze.el, e, f, (mx * CELL) / K, (my * CELL) / K);
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = grit;
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "source-over";
        air.drawImage(veil.el, 0, 0, W, H);
      }
      // What has settled along the bottom
      for (let i = 0; i < cols; i++)
        if (pile[i]! > 0.15) {
          const h = pile[i]!;
          const q = i * 3;
          c.fillStyle = `rgb(${tint[q]! | 0},${tint[q + 1]! | 0},${tint[q + 2]! | 0})`;
          c.fillRect(i * CW, H - h, CW + 0.3, h + 1);
          c.fillStyle = "rgba(255,255,255,.28)";
          c.fillRect(i * CW, H - h, CW + 0.3, Math.min(1.2, h));
        }
      for (const p of heaps) if (p.behind) drawHeap(c, p);
      sign.draw(c, (g) => {
        if (marks) {
          g.save();
          g.translate(-sign.w / 2, -sign.h / 2);
          g.beginPath();
          g.roundRect(0, 0, sign.w, sign.h, 8);
          g.clip();
          g.globalCompositeOperation = "multiply";
          g.drawImage(stain.el, 0, 0, sign.w, sign.h);
          g.restore();
        }
      });
      for (const p of heaps) if (!p.behind) drawHeap(c, p);
      for (const g of grains) {
        const f = clamp((g.T - g.l) * 2);
        c.fillStyle = rgba(g.c, f * 0.9);
        c.fillRect(g.x - g.s / 2, g.y - g.s / 2, g.s, g.s);
      }
    },
  };
  // A heap of powder: a cone lit from the upper left, with little slides down
  // its face.
  function paintHeap(at: number, R: number, high: number, col: RGB): Surface {
    const w = R * 2.5;
    const s = S.canvas(w, high + 12);
    const { width, height } = s.el;
    const image = s.c.createImageData(width, height);
    const shadow = mix(col, [40, 0, 50], 0.5);
    const light = mix(col, [255, 250, 220], 0.42);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const y = (j / S.dpr - 5) / high;
        if (y < -0.05) continue;
        const x = i / S.dpr - w / 2;
        const n = fbm(x * 0.09 + at * 0.31, (j / S.dpr) * 0.09, 3) - 0.5;
        const half =
          R * (0.03 + Math.max(0, y) ** 1.12) * (1 + n * 0.12) +
          (hash2(i, j) - 0.5) * 0.8;
        const t = x / Math.max(1, half);
        if (Math.abs(t) > 1) continue;
        const lit = clamp(
          0.62 -
            t * 0.55 -
            Math.abs(t) ** 3 * 0.2 +
            n * 0.55 +
            Math.sin(t * 9 + n * 14) * 0.05 +
            (1 - y) * 0.1 +
            (hash2(i * 1.7, j * 2.3) - 0.5) * 0.3,
        );
        const o = (j * width + i) * 4;
        image.data.set(
          lit > 0.5
            ? mix(col, light, (lit - 0.5) * 2)
            : mix(shadow, col, lit * 2),
          o,
        );
        image.data[o + 3] = 255 * clamp((1 - Math.abs(t)) * half * 0.9 + 0.2);
      }
    s.c.putImageData(image, 0, 0);
    return s;
  }
  function drawHeap(c: CanvasRenderingContext2D, p: (typeof heaps)[number]) {
    const s = 1 + p.squash;
    c.save();
    c.translate(p.x, base);
    c.fillStyle = dark ? "rgba(0,0,0,.4)" : "rgba(60,20,70,.13)";
    c.beginPath();
    c.ellipse(p.R * 0.12, -3, p.R * 1.22, 5, 0, 0, TAU);
    c.fill();
    c.scale(1 / Math.sqrt(s), s);
    c.drawImage(p.art.el, -p.art.w / 2, -p.h - 5, p.art.w, p.art.h);
    c.restore();
  }
}
