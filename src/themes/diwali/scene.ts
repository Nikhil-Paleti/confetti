// Diwali. A string of small red firecrackers lies on the floor. Light its fuse
// and they go off one after another, low down, and leave red paper behind.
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
  makeGlow,
  shade,
  rgba,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** One cracker of the string. */
interface Cracker {
  i: number;
  x: number;
  y: number;
  /** Whether it lies in the far row. */
  back: boolean;
  rot: number;
  /** How long it looks from here. */
  k: number;
  art: number;
  /** How high it has jumped, and how far it has turned. */
  hop: number;
  vh: number;
  tilt: number;
  vt: number;
  lift: number;
  /** Until it goes off. */
  whole: boolean;
}

/** A scrap of red paper. */
interface Scrap {
  x: number;
  y: number;
  /** How near it lands. */
  z: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  a: number;
  va: number;
  /** How far it has turned over in the air, or how flat it lies. */
  f: number;
  vf: number;
  flat: number;
  c: RGB;
  curl: number;
  down: boolean;
  /** Above 0 when it is fading, and gone at 1. */
  fade: number;
}

/** A spark, a puff of smoke or a scorch mark, `l` seconds old. */
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  l: number;
  T: number;
  w: number;
}
interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  l: number;
  T: number;
  k: number;
}
interface Scorch {
  x: number;
  y: number;
  r: number;
  l: number;
  /** Below 1 when it is fading. */
  left: number;
  fading: boolean;
}

export function crackers(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const mid = W < 1000;
  const r = seeded(1029);
  const glow = makeGlow(S);
  const K = phone ? 0.84 : mid ? 0.95 : 1.22;
  const side = mid ? W * 0.36 : (W - 660) / 2;
  const FLOOR = H - (phone ? 15 : 25);
  const SQ = 0.66;
  const X1 = W - (phone ? 10 : mid ? 14 : 26);
  const GAP = 6.1 * K;
  const X0 = phone
    ? 190
    : mid
      ? W - 215
      : Math.max(W - side + 98, X1 - GAP * 64);
  const N = Math.floor((X1 - X0) / GAP);
  // One cracker: a rolled red tube with a gold band at each end and an open
  // clay mouth
  const CL = 25 * K;
  const CT = 7.6 * K;
  const PAD = 5;
  const art = [0, 1, 2, 3, 4, 5].map((n) => {
    const s = S.canvas(CL + PAD * 2, CT + PAD * 2, 4);
    const c = s.c;
    const q = seeded(n + 5);
    const m = n % 3;
    c.translate(PAD, PAD);
    const [red, deep] = [
      ["#d8182f", "#8e0a1c"],
      ["#e02a24", "#97110f"],
      ["#cf1440", "#840a28"],
    ][m] as [string, string];
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, 0, CT),
      [0, deep],
      [0.2, red],
      [0.33, dark ? "#f0776e" : "#ff9a90"],
      [0.46, red],
      [0.72, deep],
      [1, dark ? "#3c050e" : "#64081a"],
    );
    c.beginPath();
    c.roundRect(0, 0, CL, CT, 1.7);
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 40; i++) {
      c.fillStyle = q() < 0.5 ? "rgba(255,220,200,.1)" : "rgba(60,0,10,.12)";
      c.fillRect(q() * CL, q() * CT, 1 + q() * 5, 0.35);
    }
    c.strokeStyle = "rgba(70,0,12,.38)";
    c.lineWidth = 0.4;
    c.beginPath();
    c.moveTo(0, CT * (0.56 + q() * 0.14));
    c.lineTo(CL, CT * (0.6 + q() * 0.12));
    c.stroke();
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, 0, CT),
      [0, "#8a5312"],
      [0.18, "#e0a33a"],
      [0.32, "#fff3bc"],
      [0.5, "#e0a33a"],
      [0.78, "#96601a"],
      [1, "#5f3408"],
    );
    const w = 3 * K;
    const bend = CT * 0.12;
    for (const x of [2.2 * K, CL - 5.6 * K]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + bend, CT / 2, x, CT);
      c.lineTo(x + w, CT);
      c.quadraticCurveTo(x + w + bend, CT / 2, x + w, 0);
      c.fill();
    }
    c.restore();
    c.fillStyle = dark ? "#b48e66" : "#cfa97e";
    c.beginPath();
    c.ellipse(CL - 0.3, CT / 2, 1.7 * K, CT / 2 - 0.3, 0, 0, TAU);
    c.fill();
    c.strokeStyle = deep;
    c.lineWidth = 0.6;
    c.stroke();
    c.fillStyle = "#3f2213";
    c.beginPath();
    c.ellipse(CL - 0.1, CT / 2, 0.8 * K, CT / 4.4, 0, 0, TAU);
    c.fill();
    return s;
  });
  // How one lies: a direction on the floor, seen from low down
  const lie = (deg: number, len = 1) => {
    const a = (deg * Math.PI) / 180;
    const x = Math.cos(a);
    const y = Math.sin(a) * SQ;
    return { rot: Math.atan2(-y, x), k: Math.hypot(x, y) * len };
  };
  const spineY = (u: number) =>
    FLOOR -
    8 * K +
    Math.sin(u * 7.1 + 1) * 2.6 * K +
    Math.sin(u * 2.7) * 2.2 * K;
  const lay = (): Cracker[] =>
    Array.from({ length: N }, (_, i) => {
      const back = i % 2 === 0;
      const x = X0 + (i + 0.5) * GAP;
      return {
        i,
        x,
        y: spineY(i / N),
        back,
        ...lie((back ? -1 : 1) * (37 + r() * 24), 0.92 + r() * 0.16),
        art: (r() * art.length) | 0,
        hop: 0,
        vh: 0,
        tilt: 0,
        vt: 0,
        lift: r() * 2.4 * K,
        whole: true,
      };
    });
  let string = lay();
  let state: "wait" | "fuse" | "burst" | "calm" = "wait";
  let clock = 0;
  // Seconds until it lights itself
  let wait = 5;
  let burn = 0;
  let next = 0;
  let due = 0;
  let calm = 0;
  // 1 when a new string comes down, and 0 once it lies there
  let drop = 0;
  const sparks: Spark[] = [];
  const smoke: Puff[] = [];
  const pops: { x: number; y: number; l: number; s: number; a: number }[] = [];
  const scraps: Scrap[] = [];
  const ash: Scorch[] = [];
  const FL = 46 * K;
  const fuseAt = (u: number) => {
    const x = X0 - 2 - u * FL;
    const y =
      spineY(0) +
      Math.sin(u * 4.6) * 5.5 * K +
      u * 3 * K -
      Math.max(0, u - 0.72) * 22 * K;
    return [x, y] as const;
  };
  const sign = makeBoard(S, "Happy Diwali!", {
    x: phone ? 14 : mid ? W - 430 : W - side * 0.36 - 60,
    post: phone ? 30 : mid ? 44 : 84,
    tilt: -2,
    board: [122, 24, 74],
    edge: [232, 176, 64],
    ink: "#ffe7ae",
  });
  const HOT: RGB[] = dark
    ? [
        [255, 252, 230],
        [255, 218, 120],
        [255, 146, 44],
        [190, 60, 20],
      ]
    : [
        [255, 186, 40],
        [246, 144, 16],
        [222, 90, 10],
        [150, 44, 16],
      ];
  const spit = (x: number, y: number, v: number, T: number, up = 0.4) => {
    if (sparks.length > 420) return;
    const a = r() * TAU;
    const k = v * (0.3 + r() * 0.8);
    sparks.push({
      x,
      y,
      vx: Math.cos(a) * k,
      vy: Math.sin(a) * k * 0.8 - v * up,
      l: 0,
      T: T * (0.5 + r() * 0.9),
      w: 0.7 + r() * 0.8,
    });
  };
  const puff = (x: number, y: number, k: number) => {
    if (smoke.length < 36)
      smoke.push({
        x,
        y,
        vx: (r() - 0.6) * 22,
        vy: -9 - r() * 15,
        r: 10 * k,
        l: 0,
        T: 1.8 + r() * 1.8,
        k,
      });
  };
  const tear = (x: number, y: number, n: number, pow: number) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.08 + r() * 0.84);
      const v = (80 + r() ** 1.5 * 190) * pow * K;
      scraps.push({
        x: x + (r() - 0.5) * 10,
        y,
        z: (r() - 0.45) * 15 * K,
        vx: Math.cos(a) * v * 0.72,
        vy: Math.sin(a) * v,
        w: (2.4 + r() * 5) * K,
        h: (1.8 + r() * 2.8) * K,
        a: r() * TAU,
        va: (r() - 0.5) * 22,
        f: r() * TAU,
        vf: (r() - 0.5) * 24,
        flat: 0,
        c:
          r() < 0.86
            ? mix([188, 12, 36], [238, 44, 46], r())
            : r() < 0.6
              ? [236, 176, 64]
              : [246, 226, 200],
        curl: r(),
        down: false,
        fade: 0,
      });
    }
  };
  const bang = (p: Cracker, big = 1) => {
    const a = p.rot;
    const L = CL * p.k * 0.55;
    const x = p.x - Math.cos(a) * L;
    const y = p.y - Math.sin(a) * L - p.hop - 3 * K;
    p.whole = false;
    pops.push({ x, y, l: 0, s: (0.8 + r() * 0.5) * K * big, a: r() * TAU });
    for (let i = 0; i < 13 * big; i++) spit(x, y, 210 * K * big, 0.24);
    if (r() < 0.5 || big > 1) puff(x, y, big);
    tear(x, y, Math.round((phone ? 5 : 7) * big), 0.85 + 0.2 * big);
    ash.push({
      x: x + (r() - 0.5) * 5,
      y: Math.min(H - 3, p.y + 5 * K),
      r: (6 + r() * 7) * K * big,
      l: 0,
      left: 1,
      fading: false,
    });
    for (const q of string)
      if (q.whole && q !== p) {
        const d = Math.abs(q.x - p.x);
        if (d < 62 * K) {
          const f = (1 - d / (62 * K)) * big;
          q.vh += f * (30 + r() * 62) * K;
          q.vt += (r() - 0.5) * f * 5;
        }
      }
    for (const s of scraps)
      if (s.down) {
        const dx = s.x - x;
        const d = Math.hypot(dx, (s.y - y) * 2);
        if (d < 46 * K && r() < 0.6) {
          s.down = false;
          s.vx = (dx / (d + 4)) * 90;
          s.vy = -40 - r() * 90;
          s.va = (r() - 0.5) * 16;
          s.vf = (r() - 0.5) * 18;
        }
      }
  };
  const over = (x: number, y: number) =>
    x > X0 - FL - 14 && x < X1 + CL * 0.7 && y > FLOOR - 40 * K;
  const light = () => {
    if (state !== "wait") return;
    state = "fuse";
    burn = 0;
  };
  return {
    close: sign.close,
    hand: (x, y) => state === "wait" && over(x, y),
    step(dt) {
      clock += dt;
      if (state === "wait") {
        drop = Math.max(0, drop - dt * 2.4);
        if ((wait -= dt) < 0) light();
      }
      if (state === "fuse") {
        burn += dt / 1.7;
        const [x, y] = fuseAt(1 - Math.min(1, burn));
        for (let i = 0; i < 3; i++) spit(x, y, 95 * K, 0.2, 0.25);
        if (r() < 0.12) puff(x, y - 3, 0.4);
        if (burn >= 1) {
          state = "burst";
          next = 0;
          due = 0.05;
        }
      }
      if (state === "burst" && (due -= dt) < 0) {
        const last = next >= N - 1;
        bang(string[next]!, last ? 1.7 : 1);
        next++;
        due = 0.035 + r() ** 2.2 * 0.2;
        if (next >= N) {
          state = "calm";
          calm = 0;
        }
      }
      if (state === "calm" && (calm += dt) > 13) {
        string = lay();
        drop = 1;
        state = "wait";
        wait = 40 + r() * 25;
        for (const s of scraps) s.fade = 0.001;
        for (const s of ash) s.fading = true;
      }
      for (const p of string)
        if (p.whole) {
          p.vh -= 620 * dt;
          p.hop += p.vh * dt;
          if (p.hop < 0) {
            p.hop = 0;
            p.vh = p.vh < -70 ? p.vh * -0.3 : 0;
          }
          p.vt += (-p.tilt * 160 - p.vt * 9) * dt;
          p.tilt += p.vt * dt;
        }
      for (let i = sparks.length; i--;) {
        const p = sparks[i]!;
        p.l += dt;
        if (p.l > p.T) {
          sparks[i] = sparks[sparks.length - 1]!;
          sparks.pop();
          continue;
        }
        p.vy += 420 * dt;
        p.vx *= 0.96;
        p.vy *= 0.97;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > FLOOR + 8) {
          p.y = FLOOR + 8;
          p.vy *= -0.4;
        }
      }
      for (let i = smoke.length; i--;) {
        const p = smoke[i]!;
        p.l += dt;
        p.x += (p.vx + (noise(p.y * 0.02, clock * 0.5) - 0.5) * 24) * dt;
        p.y += p.vy * dt;
        p.vx *= 0.99;
        p.r += 11 * p.k * dt;
        if (p.l > p.T) smoke.splice(i, 1);
      }
      for (let i = pops.length; i--;)
        if ((pops[i]!.l += dt * 9) > 1) pops.splice(i, 1);
      for (let i = ash.length; i--;) {
        const p = ash[i]!;
        p.l += dt;
        if (p.fading && (p.left -= dt * 0.7) <= 0.01) ash.splice(i, 1);
      }
      for (let i = scraps.length; i--;) {
        const p = scraps[i]!;
        if (p.fade && (p.fade += dt * 0.6) > 1) {
          scraps.splice(i, 1);
          continue;
        }
        if (p.down) continue;
        const flap = Math.abs(Math.cos(p.f));
        p.vy += 520 * dt;
        const top = 46 + (1 - flap) * 120;
        if (p.vy > top) p.vy = lerp(p.vy, top, 0.14);
        p.vx *= 0.975;
        p.vy *= 0.995;
        p.x += (p.vx + Math.sin(p.f) * 26) * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        p.f += p.vf * dt;
        p.va *= 0.99;
        const g = FLOOR + 1 + p.z;
        if (p.y > g && p.vy > 0) {
          p.y = Math.min(g, H - 2);
          p.down = true;
          p.flat = 0.35 + r() * 0.4;
          p.a = p.a % TAU;
        }
      }
      if (scraps.length > (phone ? 260 : 520))
        scraps.splice(0, scraps.length - (phone ? 260 : 520));
    },
    move(x, y, px, py) {
      const vx = x - px;
      const sp = Math.hypot(vx, y - py);
      if (y < FLOOR - 46 || sp < 2) return;
      for (const s of scraps)
        if (s.down && !s.fade) {
          const d = Math.hypot(s.x - x, (s.y - y) * 1.4);
          if (d < 42 && r() < 0.5) {
            const k = 1 - d / 42;
            s.down = false;
            s.vx = clamp(vx * 14, -240, 240) * k;
            s.vy = -(20 + r() * 90) * k * Math.min(1, sp / 12);
            s.va = (r() - 0.5) * 12;
            s.vf = (r() - 0.5) * 14;
          }
        }
    },
    down(x, y) {
      if (over(x, y)) light();
    },
    // It never goes off by itself for visitors who prefer reduced motion.
    pose() {
      tear(lerp(X0, X1, 0.5), FLOOR - 20, 16, 1);
      for (let i = 0; i < 160; i++) this.step(1 / 60, 0);
    },
    draw(c, air) {
      // Scorch marks, then what lies behind
      for (const p of ash)
        glow(
          c,
          p.x,
          p.y,
          p.r * 1.9,
          dark ? [8, 6, 10] : [96, 78, 74],
          (dark ? 0.4 : 0.1) * p.left * Math.min(1, p.l * 3),
        );
      sign.draw(c);
      const above = state === "wait" ? drop : 0;
      const al = 1 - above * above;
      const up = above * above * 34;
      for (const p of pops) {
        glow(
          air,
          p.x,
          p.y,
          105 * p.s,
          dark ? [255, 158, 62] : [255, 216, 140],
          (1 - p.l) * (dark ? 0.55 : 0.6),
        );
        c.save();
        c.translate(p.x, FLOOR + 3);
        c.scale(1, 0.26);
        glow(
          c,
          0,
          0,
          90 * p.s,
          dark ? [255, 160, 70] : [255, 196, 96],
          (1 - p.l) * 0.5,
        );
        c.restore();
      }
      const scrap = (p: Scrap) => {
        const k = p.down ? p.flat : Math.cos(p.f);
        const s = Math.abs(k) * 0.9 + 0.1;
        const tone = p.down ? 0.86 + p.curl * 0.14 : 0.72 + 0.28 * Math.abs(k);
        const col: RGB = mix([10, 0, 8], p.c, tone * (dark ? 0.8 : 1));
        c.save();
        if (p.fade) c.globalAlpha = clamp(1 - p.fade);
        c.translate(p.x, p.y);
        if (p.down) {
          c.fillStyle = dark ? "rgba(0,0,0,.4)" : "rgba(70,20,20,.22)";
          c.save();
          c.scale(1, 0.55);
          c.rotate(p.a);
          c.fillRect(-p.w / 2 + 0.6, -p.h / 2 + 1.8, p.w, p.h);
          c.fillStyle = rgba(col);
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          c.fillStyle = rgba(mix(col, [255, 220, 210], 0.34));
          c.fillRect(-p.w / 2, -p.h / 2, p.w * (0.16 + p.curl * 0.24), p.h);
          c.restore();
        } else {
          c.rotate(p.a);
          c.scale(1, s);
          c.fillStyle = rgba(k > 0 ? col : mix(col, [240, 190, 180], 0.4));
          c.beginPath();
          c.moveTo(-p.w / 2, -p.h / 2);
          c.quadraticCurveTo(0, -p.h / 2 - p.curl * 2.4, p.w / 2, -p.h / 2);
          c.lineTo(p.w / 2, p.h / 2);
          c.quadraticCurveTo(0, p.h / 2 - p.curl * 2.4, -p.w / 2, p.h / 2);
          c.fill();
        }
        c.restore();
      };
      for (const p of scraps) if (p.down && p.z < -1) scrap(p);
      // The string: the far row, the braid, then the near row
      c.save();
      c.globalAlpha = al;
      c.translate(0, -up);
      const live = string.filter((p) => p.whole);
      const one = (p: Cracker) => {
        const s = art[p.art]!;
        const y = p.y - p.hop - p.lift;
        c.save();
        c.globalAlpha = al;
        c.fillStyle = dark ? "rgba(0,0,0,.5)" : "rgba(70,26,24,.2)";
        for (const e of [0, 2.2]) {
          c.save();
          c.translate(p.x + 1.5 + p.hop * 0.2, p.y + CT * 0.5 + up);
          c.rotate(p.rot);
          c.scale(-1, 1);
          c.beginPath();
          c.roundRect(
            -e,
            -CT * 0.3 - e * 0.3,
            CL * p.k + e * 2,
            CT * 0.72 + e * 0.6,
            CT * 0.34,
          );
          c.fill();
          c.restore();
        }
        c.translate(p.x, y);
        c.rotate(p.rot + p.tilt);
        c.scale(-p.k, 1);
        c.drawImage(s.el, -PAD, -CT / 2 - PAD, s.w, s.h);
        c.restore();
      };
      if (live.length) {
        for (const p of live) if (p.back) one(p);
        const i0 = live[0]!.i;
        const cord = (w: number, col: string, o: number) => {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.lineCap = "round";
          c.beginPath();
          for (let i = i0; i <= N; i++) {
            const p = string[Math.min(i, N - 1)]!;
            const y = spineY(i / N) - 1.6 * K - p.hop * 0.8 + o;
            c[i > i0 ? "lineTo" : "moveTo"](X0 + i * GAP, y);
          }
          c.stroke();
        };
        cord(3 * K, dark ? "#3f2f20" : "#5f4526", 0.6);
        cord(2 * K, dark ? "#8b6a44" : "#94703f", 0);
        cord(0.7 * K, dark ? "#c9a874" : "#d0ac72", -0.4 * K);
        for (const p of live) if (!p.back) one(p);
      }
      // The fuse
      if (state === "wait" || state === "fuse") {
        const end = state === "fuse" ? 1 - Math.min(1, burn) : 1;
        for (const [w, col, o] of [
          [3 * K, dark ? "rgba(0,0,0,.45)" : "rgba(70,30,20,.18)", 3],
          [2.2 * K, dark ? "#54422e" : "#6b5232", 0.5],
          [1.5 * K, dark ? "#bca47c" : "#b3956a", 0],
        ] as const) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.lineCap = "round";
          c.beginPath();
          for (let i = 0; i <= 26; i++) {
            const [x, y] = fuseAt((i / 26) * end);
            c[i ? "lineTo" : "moveTo"](x, y + o);
          }
          c.stroke();
        }
        c.strokeStyle = dark ? "rgba(60,40,24,.8)" : "rgba(96,70,44,.8)";
        c.lineWidth = 0.7;
        for (let u = 0; u < end; u += 0.05) {
          const [x, y] = fuseAt(u);
          c.beginPath();
          c.moveTo(x - 0.8, y - 0.9);
          c.lineTo(x + 0.8, y + 0.9);
          c.stroke();
        }
        if (state === "fuse") {
          const [x, y] = fuseAt(end);
          c.strokeStyle = dark ? "rgba(120,112,108,.35)" : "rgba(70,60,58,.32)";
          c.lineWidth = 1.3;
          c.beginPath();
          for (let i = 0; i <= 14; i++) {
            const [fx, fy] = fuseAt(lerp(end, 1, i / 14));
            c[i ? "lineTo" : "moveTo"](fx, fy + 2.4);
          }
          c.stroke();
          glow(c, x, y, 15 * K, dark ? [255, 206, 110] : [255, 176, 50], 0.95);
          glow(
            air,
            x,
            y,
            54 * K,
            dark ? [255, 146, 52] : [255, 214, 140],
            0.5 + 0.2 * noise(clock * 20, 1),
          );
          c.fillStyle = "#fffbe8";
          c.beginPath();
          c.arc(x, y, 1.7 * K, 0, TAU);
          c.fill();
        }
      }
      c.restore();
      for (const p of scraps) if (p.down && p.z >= -1) scrap(p);
      for (const p of scraps) if (!p.down) scrap(p);
      c.save();
      c.beginPath();
      c.rect(sign.x - 14, sign.y - 22, sign.w + 34, sign.h + 30);
      c.clip();
      sign.draw(c);
      c.restore();
      for (const p of smoke) {
        const u = p.l / p.T;
        glow(
          c,
          p.x,
          p.y,
          p.r * 1.8,
          dark ? [150, 146, 160] : [128, 122, 138],
          smooth(0, 0.12, u) * (1 - u) ** 1.3 * (dark ? 0.2 : 0.26),
        );
      }
      c.lineCap = "round";
      c.globalCompositeOperation = dark ? "lighter" : "source-over";
      for (const p of sparks) {
        const u = p.l / p.T;
        const q = u * 3;
        const n = Math.min(2, q | 0);
        c.strokeStyle = rgba(mix(HOT[n]!, HOT[n + 1]!, q - n), (1 - u) ** 0.7);
        c.lineWidth = p.w;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022);
        c.stroke();
      }
      for (const p of pops) {
        const k = 1 - p.l;
        glow(
          c,
          p.x,
          p.y,
          30 * p.s * (0.7 + p.l * 0.6),
          dark ? [255, 232, 160] : [255, 182, 52],
          k,
        );
        c.fillStyle = dark
          ? `rgba(255,252,232,${k})`
          : `rgba(255,240,186,${k})`;
        c.beginPath();
        for (let i = 0; i < 22; i++) {
          const q = p.a + (i / 22) * TAU;
          const e =
            (i % 2 ? 3.6 : 9 + 9 * hash2(i, (p.a * 99) | 0)) *
            p.s *
            (0.7 + p.l * 0.7);
          c[i ? "lineTo" : "moveTo"](
            p.x + Math.cos(q) * e,
            p.y + Math.sin(q) * e,
          );
        }
        c.closePath();
        c.fill();
        if (!dark) {
          c.strokeStyle = `rgba(244,140,16,${k})`;
          c.lineWidth = 1;
          c.stroke();
        }
      }
      c.globalCompositeOperation = "source-over";
    },
  };
}
