// Diwali. A long string of red firecrackers lies across the floor. It burns
// from its fuse, or both ways from a click, and its light turns the smoke gold.
// The last cracker sends up gold shells, and then a new string rolls in.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  hash2,
  lerp,
  makeGlow,
  mix,
  noise,
  rgba,
  seeded,
  smooth,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";
import { smoke } from "../shared/smoke";
import { KINDS, makeCrackers } from "./cracker";
import { makePaper } from "./paper";
import { makeShells, type Shell } from "./shells";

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
  kind: number;
  lift: number;
  /** How high it has jumped, and how far it has turned. */
  hop: number;
  vh: number;
  tilt: number;
  vt: number;
  /** Until it goes off. */
  whole: boolean;
}

/** Where the string burns, and which way that goes. */
interface Front {
  next: number;
  step: 1 | -1;
  /** Seconds until the next bang. */
  due: number;
  /** Its light, from 0 to 1. It follows the bangs slowly, so it can't flash. */
  heat: number;
  at?: { x: number; y: number };
}

/** A cracker that is thrown up and goes off in the air. */
interface Thrown {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  kind: number;
  left: number;
}

/** A spark, a star of light or a puff of smoke, `age` seconds old. */
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}
interface Star {
  x: number;
  y: number;
  /** From 0 to 1. */
  age: number;
  size: number;
  turn: number;
}
interface Puff {
  x: number;
  y: number;
  r: number;
  grow: number;
  rise: number;
  drift: number;
  turn: number;
  spin: number;
  look: HTMLCanvasElement[];
  age: number;
  life: number;
  /** How much gold light is in it. */
  lit: number;
}

/** Sparks, from hot to cold. */
const HOT_LIGHT: readonly RGB[] = [
  [255, 186, 40],
  [246, 144, 16],
  [222, 90, 10],
  [150, 44, 16],
];
const HOT_DARK: readonly RGB[] = [
  [255, 252, 230],
  [255, 218, 120],
  [255, 146, 44],
  [190, 60, 20],
];
/** The width in the middle that is most likely full of text. */
const TEXT = 700;

export function crackers(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const mid = W < 1000;
  const r = seeded(1029);
  const glow = makeGlow(S);
  const K = phone ? 0.84 : mid ? 0.95 : clamp(W / 1440, 1.1, 1.36) * 1.05;
  const cracker = makeCrackers(S, K);
  const CL = cracker.length;
  const CT = cracker.thick;

  // The floor is low under the text, and comes up on both sides of it
  const sideways = (x: number) =>
    smooth(TEXT * 0.4, TEXT * 0.5 + W * 0.16, Math.abs(x - W / 2));
  const LOW = H - (phone ? 13 : 17);
  const RISE = phone ? 0 : mid ? 12 : 30;
  const floor = (x: number) => LOW - RISE * sideways(x);
  const X0 = phone ? 44 : 74;
  const X1 = W - (phone ? 8 : 22);
  const GAP = 5.4 * K;
  const N = Math.floor((X1 - X0) / GAP);
  const spine = (x: number) =>
    floor(x) +
    (Math.sin((x * 0.0126) / K + 1) * 5 + Math.sin((x * 0.0221) / K) * 3) *
      (phone ? 0.5 : lerp(0.35, 1, sideways(x)));

  const lay = (): Cracker[] =>
    Array.from({ length: N }, (_, i) => {
      const x = X0 + (i + 0.5) * GAP;
      const back = i % 2 === 0;
      // A direction on the floor, seen from low down. Flatter where it is low
      const out = lerp(phone ? 34 : 27, 37, sideways(x)) + r() * 22;
      const way = (spine(x - 4) - spine(x + 4)) / 8 / 0.5;
      const a = Math.atan(way) + ((back ? -1 : 1) * out * Math.PI) / 180;
      const down = Math.sin(a) * 0.66;
      return {
        i,
        x,
        y: spine(x),
        back,
        rot: Math.atan2(-down, Math.cos(a)),
        k: Math.hypot(Math.cos(a), down) * (0.92 + r() * 0.16),
        kind: (r() * KINDS) | 0,
        lift: r() * 2.4 * K,
        hop: 0,
        vh: 0,
        tilt: 0,
        vt: 0,
        whole: true,
      };
    });
  const FUSE = (phone ? 30 : 48) * K;
  const fuseAt = (u: number) =>
    [
      X0 - 1 - u * FUSE,
      spine(X0) +
        Math.sin(u * 4.6) * 5.5 * K +
        u * 2 * K -
        Math.max(0, u - 0.7) * 24 * K,
    ] as const;

  const sign = makeBoard(S, "Happy Diwali!", {
    x: phone ? 14 : mid ? W - 190 : W - (W - 660) * 0.18 - 74,
    post: phone ? 46 : mid ? 70 : 92,
    tilt: -2,
    board: [122, 24, 74],
    edge: [232, 176, 64],
    ink: "#ffe7ae",
  });
  const paper = makePaper(S, K, (x) => floor(x) + 7, r);
  const shells = makeShells(S, glow);
  // Each curl as it is, and with the light of the crackers in it
  const looks = [3, 21, 38].map((seed) =>
    dark
      ? smoke(S, seed, [112, 101, 98], [255, 150, 40])
      : smoke(S, seed, [168, 156, 150], [255, 172, 52]),
  );
  const HOT = dark ? HOT_DARK : HOT_LIGHT;
  /** Seconds from one bang to the next: all of it takes about six. */
  const PACE = clamp(5.6 / N, 0.016, 0.06);

  let string = lay();
  let state: "wait" | "burn" | "quiet" | "roll" = "wait";
  let clock = 0;
  // Seconds until it lights itself
  let wait = 4.5;
  // How much of the fuse has burned, or undefined when it doesn't burn
  let fuse: number | undefined;
  let quiet = 0;
  // How far a new string has rolled out, and how many crackers lie there
  let roll = 0;
  let laid = N;
  let glint = 1;
  let fronts: Front[] = [];
  let plan: { due: number; go(): void }[] = [];
  let thrown: Thrown[] = [];
  let sparks: Spark[] = [];
  let puffs: Puff[] = [];
  let pops: Star[] = [];
  let glints: Star[] = [];

  const spit = (x: number, y: number, v: number, life: number, up = 0.4) => {
    if (sparks.length > 460) return;
    const a = r() * TAU;
    const k = v * (0.3 + r() * 0.8);
    sparks.push({
      x,
      y,
      vx: Math.cos(a) * k,
      vy: Math.sin(a) * k * 0.8 - v * up,
      age: 0,
      life: life * (0.5 + r() * 0.9),
    });
  };
  const puff = (x: number, y: number, k: number) => {
    if (puffs.length > (phone ? 34 : 72)) return;
    puffs.push({
      x: x + (r() - 0.5) * 30,
      y: y + 6,
      r: lerp(26, 44, r()) * k,
      grow: lerp(58, 100, r()) * k,
      rise: lerp(44, 112, r()) * (phone ? 0.75 : 1),
      drift: lerp(6, 34, r()),
      turn: r() * TAU,
      spin: (r() - 0.5) * 0.5,
      look: looks[(r() * 3) | 0]!,
      age: 0,
      life: lerp(4.2, 7, r()),
      lit: 0.5,
    });
  };
  const bang = (x: number, y: number, size = 1) => {
    pops.push({
      x,
      y,
      age: 0,
      size: (0.8 + r() * 0.6) * K * size,
      turn: r() * TAU,
    });
    for (let i = 0; i < 9 * size; i++) spit(x, y, 230 * K * size, 0.26);
    paper.tear(x, y, Math.round((phone ? 4 : 5) * size), 0.9 + 0.2 * size);
    if (r() < 0.36 || size > 1) puff(x, y, size > 1 ? 1.25 : 1);
  };
  const goOff = (p: Cracker, last: boolean) => {
    p.whole = false;
    const size = last ? 1.7 : 1;
    if (!last && r() < 0.17) {
      thrown.push({
        x: p.x,
        y: p.y - 6,
        vx: (r() - 0.5) * 230,
        vy: -(210 + r() * 190) * K,
        rot: p.rot,
        vr: (r() - 0.5) * 30,
        kind: p.kind,
        left: 0.22 + r() * 0.34,
      });
      return;
    }
    const L = CL * p.k * 0.55;
    const x = p.x - Math.cos(p.rot) * L;
    bang(x, p.y - Math.sin(p.rot) * L - p.hop - 3 * K, size);
    paper.shake(x);
    // The ones beside it jump
    for (let i = Math.max(0, p.i - 9); i < Math.min(N, p.i + 10); i++) {
      const q = string[i]!;
      if (!q.whole) continue;
      const f = (1 - Math.abs(i - p.i) / 10) * size;
      q.vh += f * (24 + r() * 60) * K;
      q.vt += (r() - 0.5) * f * 6;
    }
  };

  /** Shells from `from`, beside the text first and one above it. */
  const finale = (from: number) => {
    const left = from < W / 2;
    const near = (u: number) => W * (left ? u : 1 - u);
    const show: [number, number, number, number, Shell][] = phone
      ? [
          [0.1, from, near(0.27), 0.3, "willow"],
          [0.7, near(0.64), near(0.76), 0.46, "palm"],
          [1.4, W / 2, W / 2, 0.24, "willow"],
        ]
      : [
          [0.1, from, near(0.14), 0.33, "willow"],
          [0.55, near(0.78), near(0.87), 0.42, "palm"],
          [1.5, W / 2, W / 2, 0.36, "willow"],
          [1.6, near(0.93), near(0.86), 0.27, "willow"],
          [1.95, near(0.2), near(0.13), 0.5, "palm"],
        ];
    plan = show.map(([due, x0, x, y, shell]) => ({
      due,
      go: () => shells.launch(x0, x, y * H, shell),
    }));
  };

  /** Lights the fuse, or the string itself both ways from here. */
  const light = (i?: number) => {
    if (state !== "wait") return;
    state = "burn";
    if (i === undefined) fuse = 0;
    else
      fronts = [
        { next: i, step: -1, due: 0.05, heat: 0 },
        { next: i + 1, step: 1, due: 0.1, heat: 0 },
      ];
  };
  const over = (x: number, y: number) =>
    x > X0 - FUSE - 12 && x < X1 + 12 && y > spine(x) - 24 * K;

  const burnOn = (dt: number) => {
    if (fuse !== undefined) {
      fuse += dt / 1.5;
      const [x, y] = fuseAt(1 - Math.min(1, fuse));
      for (let i = 0; i < 3; i++) spit(x, y, 100 * K, 0.2, 0.25);
      if (r() < 0.06) puff(x, y, 0.5);
      if (fuse >= 1) {
        fuse = undefined;
        fronts = [{ next: 0, step: 1, due: 0, heat: 0 }];
      }
    }
    for (const f of fronts) {
      f.due -= dt;
      f.heat = Math.max(0, f.heat - dt * 1.5);
      while (f.due < 0 && string[f.next]) {
        const p = string[f.next]!;
        f.next += f.step;
        const last = !string.some((q) => q.whole && q !== p);
        goOff(p, last);
        f.at = { x: p.x, y: p.y };
        f.heat = Math.min(1, f.heat + 0.3);
        if (last) {
          finale(p.x);
          state = "quiet";
          quiet = 0;
        }
        // In fits and starts: some at once, and then a stop
        const kind = r();
        f.due +=
          PACE *
          (kind < 0.1 ? 3.6 + r() * 3 : kind < 0.4 ? 0.1 : 0.4 + r() * 1.1);
      }
    }
    fronts = fronts.filter((f) => string[f.next] || f.heat > 0);
  };

  const rollOut = (dt: number) => {
    roll += dt / (phone ? 2.4 : 3.6);
    const to = smooth(0, 1, roll) * N;
    while (laid < to && laid < N) {
      const p = string[laid++]!;
      p.hop = 3 * K;
      p.vh = 20 * K;
      p.vt = (r() - 0.5) * 6;
    }
    paper.sweep(X0 + laid * GAP);
    if (roll < 1.12) return;
    state = "wait";
    wait = 45 + r() * 25;
    paper.swept();
  };

  /** A glint on one of the gold bands, now and then. */
  const shine = () => {
    glint = 0.25 + r() * 0.5;
    const p = string[(r() * N) | 0]!;
    const L = CL * p.k * (r() < 0.5 ? 0.15 : 0.84);
    glints.push({
      x: p.x - Math.cos(p.rot) * L,
      y: p.y - p.lift - Math.sin(p.rot) * L - 1.4 * K,
      age: 0,
      size: 0.7 + r() * 0.6,
      turn: 0,
    });
  };

  const drawSmoke = (air: CanvasRenderingContext2D, p: Puff) => {
    const u = p.age / p.life;
    const size = p.r + p.grow * u ** 0.7;
    const alpha = smooth(0, 0.1, u) * smooth(1, 0.35, u);
    air.save();
    air.translate(p.x, p.y - p.rise * (1 - (1 - u) ** 1.8));
    air.scale(1.3, 0.85);
    air.rotate(p.turn);
    const stamp = (n: number, a: number) => {
      air.globalAlpha = alpha * a;
      air.drawImage(p.look[n]!, -size, -size, size * 2, size * 2);
    };
    stamp(0, (dark ? 0.62 : 0.5) * (1 - p.lit * 0.6));
    if (p.lit > 0.03) stamp(1, p.lit * (dark ? 0.92 : 0.9));
    air.restore();
  };

  const drawString = (c: CanvasRenderingContext2D) => {
    const there = string.filter((p) => p.whole && p.i < laid);
    const at = (p: Cracker, x: number, y: number, rot: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(-p.k, 1);
    };
    for (const p of there) {
      at(p, p.x + 1.5 + p.hop * 0.2, p.y + CT * 0.45, p.rot);
      cracker.shadow(c);
      c.restore();
    }
    const row = (back: boolean) => {
      for (const p of there) {
        if (p.back !== back) continue;
        at(p, p.x, p.y - p.hop - p.lift, p.rot + p.tilt);
        cracker.tube(c, p.kind);
        c.restore();
      }
    };
    const braid = (width: number, color: string, dy: number) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      let before = -2;
      for (const p of there) {
        const y = p.y - 1.6 * K - p.hop * 0.8 + dy;
        c[p.i === before + 1 ? "lineTo" : "moveTo"](p.x, y);
        before = p.i;
      }
      c.stroke();
    };
    row(true);
    braid(3 * K, dark ? "#3f2f20" : "#5f4526", 0.6);
    braid(2 * K, dark ? "#8b6a44" : "#94703f", 0);
    braid(0.7 * K, dark ? "#c9a874" : "#d0ac72", -0.4 * K);
    row(false);
  };

  const drawFuse = (
    c: CanvasRenderingContext2D,
    air: CanvasRenderingContext2D,
  ) => {
    const end = 1 - Math.min(1, fuse ?? 0);
    const line = (width: number, color: string, dy: number) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i <= 26; i++) {
        const [x, y] = fuseAt((i / 26) * end);
        c[i ? "lineTo" : "moveTo"](x, y + dy);
      }
      c.stroke();
    };
    line(3 * K, dark ? "rgba(0,0,0,.45)" : "rgba(70,30,20,.18)", 3);
    line(2.2 * K, dark ? "#54422e" : "#6b5232", 0.5);
    line(1.5 * K, dark ? "#bca47c" : "#b3956a", 0);
    c.strokeStyle = dark ? "rgba(60,40,24,.8)" : "rgba(96,70,44,.8)";
    c.lineWidth = 0.7;
    c.beginPath();
    for (let u = 0; u < end; u += 0.05) {
      const [x, y] = fuseAt(u);
      c.moveTo(x - 0.8, y - 0.9);
      c.lineTo(x + 0.8, y + 0.9);
    }
    c.stroke();
    if (fuse === undefined) return;
    const [x, y] = fuseAt(end);
    glow(c, x, y, 15 * K, dark ? [255, 206, 110] : [255, 176, 50], 0.95);
    const alpha = 0.5 + 0.12 * noise(clock * 6, 1);
    glow(air, x, y, 60 * K, dark ? [255, 146, 52] : [255, 214, 140], alpha);
    c.fillStyle = "#fffbe8";
    c.beginPath();
    c.arc(x, y, 1.7 * K, 0, TAU);
    c.fill();
  };

  /** The rest of the new string, wound up and seen from its side. */
  const drawRoll = (c: CanvasRenderingContext2D) => {
    const x = X0 + laid * GAP;
    const y = spine(x);
    const R = Math.sqrt(1 - laid / N) * (phone ? 24 : 36) + 4;
    const d = CT * 0.98;
    const turned = (x - X0) / Math.max(12, R);
    const n = Math.min(110, Math.floor((Math.PI * R * R) / (d * d * 0.94)));
    c.save();
    c.translate(x + 2, y + 3);
    c.scale(1, 0.22);
    glow(c, 0, 0, R * 1.5, dark ? [0, 0, 0] : [80, 26, 20], dark ? 0.7 : 0.34);
    c.restore();
    for (let i = n; i--;) {
      const q = Math.sqrt((i + 0.5) / n) * (R - d * 0.4);
      const a = (q / (d * 0.92)) * TAU + turned;
      cracker.end(c, i, x + Math.cos(a) * q, y - R + 4 * K + Math.sin(a) * q);
    }
  };

  const drawSparks = (c: CanvasRenderingContext2D) => {
    c.lineCap = "round";
    c.lineWidth = 1.15;
    // Sorted by heat, so that each color is one stroke
    for (let b = 0; b < 8; b++) {
      const u = (b + 0.5) / 8;
      const n = Math.min(2, (u * 3) | 0);
      const color = mix(HOT[n]!, HOT[n + 1]!, u * 3 - n);
      c.strokeStyle = rgba(color, (1 - u) ** 0.7);
      c.beginPath();
      for (const p of sparks) {
        if (((p.age / p.life) * 8) >> 0 !== b) continue;
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022);
      }
      c.stroke();
    }
  };
  const drawPop = (c: CanvasRenderingContext2D, p: Star) => {
    const k = 1 - p.age;
    const size = p.size * (0.7 + p.age * 0.7);
    glow(c, p.x, p.y, 30 * size, dark ? [255, 232, 160] : [255, 182, 52], k);
    c.fillStyle = dark ? `rgba(255,252,232,${k})` : `rgba(255,240,186,${k})`;
    c.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = p.turn + (i / 22) * TAU;
      const e = i % 2 ? 3.6 : 9 + 9 * hash2(i, (p.turn * 99) | 0);
      c.lineTo(p.x + Math.cos(a) * e * size, p.y + Math.sin(a) * e * size);
    }
    c.closePath();
    c.fill();
    if (dark) return;
    c.strokeStyle = `rgba(244,140,16,${k})`;
    c.lineWidth = 1;
    c.stroke();
  };
  const drawGlint = (c: CanvasRenderingContext2D, p: Star) => {
    const k = Math.sin(p.age * Math.PI);
    const size = 6.5 * p.size * k * K;
    glow(c, p.x, p.y, size * 1.3, [255, 226, 140], k * 0.8);
    c.fillStyle = "#fffdf0";
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const e = i % 2 ? size * 0.13 : size;
      const a = (i * TAU) / 8;
      c.lineTo(p.x + Math.cos(a) * e, p.y + Math.sin(a) * e);
    }
    c.fill();
  };

  return {
    close: sign.close,
    hand: (x, y) => state === "wait" && over(x, y),
    step(dt) {
      clock += dt;
      if (state === "wait") {
        if ((wait -= dt) < 0) light();
        if ((glint -= dt) < 0) shine();
      }
      if (fuse !== undefined || fronts.length) burnOn(dt);
      plan = plan.filter((p) => {
        if ((p.due -= dt) > 0) return true;
        p.go();
        return false;
      });
      if (state === "quiet" && (quiet += dt) > 9) {
        state = "roll";
        roll = 0;
        laid = 0;
        string = lay();
      }
      if (state === "roll") rollOut(dt);

      for (const p of string) {
        if (!p.whole || !(p.hop || p.vh || p.tilt || p.vt)) continue;
        p.vh -= 620 * dt;
        p.hop += p.vh * dt;
        if (p.hop < 0) {
          p.hop = 0;
          p.vh = p.vh < -70 ? p.vh * -0.3 : 0;
        }
        p.vt += (-p.tilt * 160 - p.vt * 9) * dt;
        p.tilt += p.vt * dt;
        if (!p.hop && Math.abs(p.tilt) < 0.002 && Math.abs(p.vt) < 0.02)
          p.tilt = p.vt = 0;
      }
      thrown = thrown.filter((p) => {
        p.vy += 620 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        spit(p.x, p.y, 40, 0.16, 0);
        if ((p.left -= dt) > 0) return true;
        bang(p.x, p.y, 1.1);
        return false;
      });
      sparks = sparks.filter((p) => {
        p.vy += 420 * dt;
        p.vx *= 0.96;
        p.vy *= 0.97;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > floor(p.x) + 14) {
          p.y = floor(p.x) + 14;
          p.vy *= -0.4;
        }
        return (p.age += dt) < p.life;
      });
      puffs = puffs.filter((p) => {
        p.x += p.drift * dt;
        p.turn += p.spin * dt;
        const high = (p.rise * p.age) / p.life;
        let light = shells.lightAt(p.x);
        for (const f of fronts)
          if (f.at)
            light +=
              f.heat *
              1.25 *
              Math.exp(-(((p.x - f.at.x) / 150) ** 2) - (high / 150) ** 2);
        light = Math.min(1, light);
        p.lit += (light - p.lit) * (light > p.lit ? 0.16 : 0.022);
        return (p.age += dt) < p.life;
      });
      pops = pops.filter((p) => (p.age += dt * 8) < 1);
      glints = glints.filter((p) => (p.age += dt * 1.5) < 1);
      paper.step(dt);
      shells.step(dt, (x, y) => spit(x, y, 26, 0.3, 0));
    },
    move(x, y, fromX, fromY) {
      const speed = Math.hypot(x - fromX, y - fromY);
      if (y < floor(x) - 40 || speed < 2) return;
      paper.brush(x, y, x - fromX, speed);
      if (state !== "wait") return;
      // It rustles under the mouse
      for (const p of string) {
        const near = 1 - Math.abs(p.x - 8 - x) / 20;
        if (near < 0 || p.hop > 1) continue;
        p.vh += near * 34 * Math.min(1, speed / 10);
        p.vt += (r() - 0.5) * 3;
      }
    },
    down(x, y) {
      if (!over(x, y)) return;
      const i = Math.round((x + CL * 0.3 - X0) / GAP);
      light(x < X0 ? undefined : clamp(i, 0, N - 1));
    },
    // It lies there and never goes off for visitors who prefer reduced motion.
    pose() {},
    draw(c, air) {
      // Warm light that stays along the floor
      const high = phone ? 110 : 170;
      const warm = air.createLinearGradient(0, H - high, 0, H);
      for (let i = 0; i <= 6; i++)
        warm.addColorStop(
          i / 6,
          rgba(
            dark ? [120, 58, 20] : [255, 214, 142],
            (i / 6) ** 1.8 * (dark ? 0.34 : 0.5),
          ),
        );
      air.fillStyle = warm;
      air.fillRect(0, H - high, W, high);
      for (const { at, heat } of fronts)
        if (at)
          glow(
            air,
            at.x,
            at.y - 8,
            (phone ? 100 : 150) * (0.8 + heat * 0.4),
            dark ? [255, 158, 62] : [255, 206, 118],
            heat * (dark ? 0.62 : 0.8),
          );
      shells.light(air);
      for (const p of puffs) drawSmoke(air, p);

      paper.behind(c);
      sign.draw(c);
      for (const { at, heat } of fronts) {
        if (!at) continue;
        c.save();
        c.translate(at.x, at.y + 11);
        c.scale(1, 0.2);
        glow(
          c,
          0,
          0,
          130 * K,
          dark ? [255, 160, 70] : [255, 186, 84],
          heat * 0.5,
        );
        c.restore();
      }
      drawString(c);
      if (laid && string[0]!.whole) drawFuse(c, air);
      if (laid < N) drawRoll(c);
      paper.before(c);
      for (const p of thrown) {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.translate(-CL / 2, 0);
        cracker.tube(c, p.kind);
        c.restore();
      }
      for (const p of glints) drawGlint(c, p);
      c.globalCompositeOperation = dark ? "lighter" : "source-over";
      drawSparks(c);
      for (const p of pops) drawPop(c, p);
      shells.draw(c);
      c.globalCompositeOperation = "source-over";
      // The words on the sign stay in front
      c.save();
      c.beginPath();
      c.rect(sign.x - 14, sign.y - 22, sign.w + 34, sign.h + 30);
      c.clip();
      sign.draw(c);
      c.restore();
    },
  };
}
