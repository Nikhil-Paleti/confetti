// July 4. Paper rockets stand by the page. Click where you want one to burst,
// and it goes there. Now and then one goes up by itself.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  seeded,
  noise,
  makeGlow,
  shade,
  rgba,
  type RGB,
  type Stage,
  type Glow,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** A rocket on the ground. */
interface Rocket {
  x: number;
  a: number;
  /** Which of the three drawings it is. */
  n: number;
  /** How far it has come up out of the ground, 0 to 1. */
  up: number;
  /** How far its fuse has burnt, and 0 until someone lights it. */
  lit: number;
  tall: number;
  /** Seconds until the next one comes up in its place. */
  rest: number;
  aim?: { x: number; y: number };
  seed: number;
}

/** A rocket in the air, on its way from `x0`, `y0` to `tx`, `ty`. */
interface Flight {
  x: number;
  y: number;
  a: number;
  a0: number;
  x0: number;
  y0: number;
  tx: number;
  ty: number;
  n: number;
  l: number;
  T: number;
}

/** A spark from a fuse, a rocket or the sparkler. */
interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  l: number;
  T: number;
  c: number;
  /** Whether it breaks into smaller ones at the end. */
  fork: boolean;
  w: number;
}

/** A star of a firework. */
interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  g: number;
  life: number;
  T: number;
  c: number;
  size: number;
  strobe?: boolean;
  crackle?: boolean;
  trail: number[];
}

export function rockets(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(74);
  const glow = makeGlow(S);
  const FIRE: RGB[] = dark
    ? [
        [255, 86, 102],
        [96, 165, 250],
        [241, 245, 249],
        [254, 224, 102],
      ]
    : [
        [210, 32, 48],
        [29, 78, 216],
        [217, 138, 12],
      ];
  // Paper rockets: a rolled tube, a cone, a stick and a fuse.
  const BW = phone ? 11 : 14;
  const BH = phone ? 38 : 50;
  const CH = phone ? 15 : 20;
  const ST = phone ? 52 : 74;
  const TOP = 8;
  const star = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    R: number,
  ) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? R * 0.4 : R;
      c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.fill();
  };
  const art = [0, 1, 2].map((n) => {
    const w = BW * 2.4;
    const h = TOP + CH + BH + ST;
    const s = S.canvas(w, h);
    const c = s.c;
    c.translate(w / 2, TOP);
    // Stick, tied to the side
    c.fillStyle = shade(
      c.createLinearGradient(1, 0, 5, 0),
      [0, "#d9ae78"],
      [1, "#8a5c30"],
    );
    c.fillRect(1.4, CH + 6, 2.6, BH + ST - 6);
    c.save();
    c.beginPath();
    c.rect(-BW / 2, CH - 1, BW, BH);
    c.clip();
    if (n === 0) {
      c.fillStyle = "#f7f2ea";
      c.fillRect(-BW, CH - 1, BW * 2, BH);
      c.fillStyle = "#c81f33";
      for (let y = -BW; y < BH + BW; y += 13) {
        c.beginPath();
        c.moveTo(-BW / 2, CH + y + 7);
        c.lineTo(BW / 2, CH + y - 2);
        c.lineTo(BW / 2, CH + y + 4.5);
        c.lineTo(-BW / 2, CH + y + 13.5);
        c.fill();
      }
    }
    if (n === 1) {
      c.fillStyle = "#1d3a86";
      c.fillRect(-BW, CH - 1, BW * 2, BH);
      c.fillStyle = "#fdf8ee";
      for (let j = 0; j < 7; j++)
        for (const x of j % 2 ? [0] : [-0.32, 0.32])
          star(c, x * BW, CH + 6 + j * (BH / 7), BW * 0.16);
    }
    if (n === 2) {
      c.fillStyle = "#c81f33";
      c.fillRect(-BW, CH - 1, BW * 2, BH);
      c.fillStyle = "#f7f2ea";
      c.fillRect(-BW, CH + BH * 0.3, BW * 2, BH * 0.4);
      c.fillStyle = "#1d3a86";
      star(c, 0, CH + BH * 0.5, BW * 0.4);
      c.fillStyle = "#e3b04a";
      c.fillRect(-BW, CH + BH * 0.27, BW * 2, 1.6);
      c.fillRect(-BW, CH + BH * 0.7, BW * 2, 1.6);
    }
    c.fillStyle = shade(
      c.createLinearGradient(-BW / 2, 0, BW / 2, 0),
      [0, "rgba(20,10,30,.42)"],
      [0.22, "rgba(255,255,255,.05)"],
      [0.36, "rgba(255,255,255,.5)"],
      [0.52, "rgba(255,255,255,0)"],
      [1, "rgba(20,10,30,.55)"],
    );
    c.fillRect(-BW, CH - 1, BW * 2, BH);
    c.fillStyle = "rgba(20,10,30,.35)";
    c.fillRect(-BW, CH - 1, BW * 2, 2.4);
    c.restore();
    c.fillStyle = "#5c3d28";
    c.beginPath();
    c.ellipse(0, CH + BH - 1, BW / 2, 1.8, 0, 0, TAU);
    c.fill();
    // Cone, wider than the tube, with a rolled lip
    const cw = BW * 0.76;
    const cc = ["#1d3a86", "#c81f33", "#1d3a86"][n]!;
    c.fillStyle = cc;
    c.beginPath();
    c.moveTo(0, -1);
    c.quadraticCurveTo(1, 1, cw, CH);
    c.quadraticCurveTo(0, CH + 5, -cw, CH);
    c.quadraticCurveTo(-1, 1, 0, -1);
    c.fill();
    c.fillStyle = shade(
      c.createLinearGradient(-cw, 0, cw, 0),
      [0, "rgba(10,5,30,.45)"],
      [0.36, "rgba(255,255,255,.42)"],
      [0.55, "rgba(255,255,255,0)"],
      [1, "rgba(10,5,30,.55)"],
    );
    c.fill();
    return { el: s.el, w, h };
  });
  const LEN = CH + BH + ST;
  const spots = phone
    ? ([
        [0.09, -0.07, 0],
        [0.19, 0.05, 1],
      ] as const)
    : W < 1180
      ? ([
          [0.045, -0.08, 0],
          [0.09, 0.03, 1],
        ] as const)
      : ([
          [0.05, -0.09, 0],
          [0.088, 0.02, 1],
          [0.128, 0.1, 2],
        ] as const);
  const stand = spots.map(([x, a, n], i): Rocket => ({
    x: x * W,
    a,
    n,
    up: 1,
    lit: 0,
    tall: ST - (phone ? 22 : 30) - (i % 2) * 14,
    rest: 0,
    seed: r() * 9,
  }));
  // A spot `y` above the foot of the stick
  const at = (p: Rocket, y: number) => {
    const b = H + ST - p.tall + (1 - p.up) * LEN;
    return { x: p.x + Math.sin(p.a) * y, y: b - Math.cos(p.a) * y };
  };
  const fuse = (p: Rocket, u: number, t: number) => {
    const b = at(p, ST + 1);
    const d = (phone ? 20 : 29) * u;
    return {
      x: b.x - d * 0.86 - Math.sin(u * 5) * 2,
      y:
        b.y +
        Math.sin(u * 3.3) * 10 +
        u * 5 +
        Math.sin(t * 2 + p.seed + u * 3) * 1.4 * u,
    };
  };
  // Sparks
  const sparks: Spark[] = [];
  const fire: Star[] = [];
  const flashes: { x: number; y: number; r: number; c: number; l: number }[] =
    [];
  const flying: Flight[] = [];
  let clock = 0;
  let auto = 1.4;
  let kind = 0;
  let due = 0;
  const HOT: RGB[] = dark
    ? [
        [255, 244, 214],
        [255, 208, 120],
        [255, 168, 70],
      ]
    : [
        [232, 142, 16],
        [214, 96, 10],
        [246, 178, 40],
      ];
  const spit = (x: number, y: number, k: number) => {
    if (sparks.length > (phone ? 280 : 680)) return;
    const a = r() * TAU;
    const v = (240 + r() ** 1.6 * 900) * k;
    sparks.push({
      x,
      y,
      px: x,
      py: y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      l: 0,
      T: 0.1 + r() * 0.24,
      c: (r() * 3) | 0,
      fork: r() < 0.42,
      w: 0.8 + r() * 0.9,
    });
  };
  // The shells of the New Year's fireworks, larger and higher up the page
  const burst = (x: number, y: number, ci: number, k: number) => {
    const alt = (ci + 1) % FIRE.length;
    const add = (star: Omit<Star, "x" | "y" | "life" | "trail">) =>
      fire.push({ x, y, life: 0, trail: [], ...star });
    const z = phone ? 1 : 1.5;
    flashes.push({ x, y, r: 90 * z, c: ci, l: 0 });
    kind++;
    if (k === 0)
      for (let i = 0; i < 46; i++) {
        const a = (TAU * i) / 46 + (r() - 0.5) * 0.14;
        const s = (1 + r() * 1.75) * z;
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 0.3,
          drag: 0.968,
          g: 0.038,
          T: 86 + r() * 34,
          c: i % 5 ? ci : alt,
          size: 1.8 + r() * 0.9,
          strobe: r() < 0.34,
        });
      }
    else if (k === 1)
      for (let i = 0; i < 66; i++) {
        const th = r() * TAU;
        const ph = Math.acos(2 * r() - 1);
        const s = (1.6 + r() * 0.95) * z;
        add({
          vx: Math.sin(ph) * Math.cos(th) * s,
          vy: Math.sin(ph) * Math.sin(th) * s,
          drag: 0.966,
          g: 0.026,
          T: 66 + r() * 26,
          c: i % 4 ? ci : alt,
          size: (1.45 + r() * 0.9) * (0.72 + 0.5 * (Math.cos(ph) * 0.5 + 0.5)),
          strobe: r() < 0.24,
        });
      }
    else if (k === 2) {
      for (let i = 0; i < 32; i++) {
        const a = (TAU * i) / 32;
        const s = (1.95 + (r() - 0.5) * 0.14) * z;
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.964,
          g: 0.024,
          T: 62 + r() * 14,
          c: ci,
          size: 2,
          strobe: true,
        });
      }
      for (let i = 0; i < 16; i++) {
        const a = (TAU * i) / 16;
        const s = (0.95 + r() * 0.18) * z;
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.96,
          g: 0.02,
          T: 52 + r() * 12,
          c: alt,
          size: 1.6,
        });
      }
    } else
      for (let i = 0; i < 15; i++) {
        const a = (TAU * i) / 15 + (r() - 0.5) * 0.12;
        const s = (1.55 + r() * 0.65) * z;
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 0.32,
          drag: 0.964,
          g: 0.036,
          T: 50 + r() * 12,
          c: ci,
          size: 2.2,
          crackle: true,
        });
      }
  };
  const sign = makeBoard(S, "Happy 4th of July!", {
    x: phone ? W - 178 : W * 0.945 - 168,
    post: phone ? 24 : 36,
    tilt: -2,
    board: [30, 58, 130],
    edge: [236, 226, 208],
  });
  const isReady = (p: Rocket) => p.up >= 1 && !p.lit;
  // The sparkler beside the sign
  const stick = { x: sign.x - (phone ? 16 : 30), y: H - (phone ? 58 : 84) };
  return {
    close: sign.close,
    step(dt) {
      clock += dt;
      auto -= dt;
      if (auto < 0) {
        auto = 8 + r() * 4;
        const ready = stand.filter(isReady);
        if (ready.length) ready[(r() * ready.length) | 0]!.lit = 0.001;
      }
      due += dt * 130;
      while (due > 1) {
        due--;
        spit(stick.x, stick.y, 0.5);
      }
      for (const p of stand) {
        if (p.rest > 0) {
          p.rest -= dt;
          if (p.rest <= 0) p.up = 0;
          continue;
        }
        if (p.up < 1) {
          p.up = Math.min(1, p.up + dt * 1.2);
          continue;
        }
        if (!p.lit) continue;
        p.lit += dt * 0.95;
        const f = fuse(p, clamp(1 - p.lit), clock);
        for (let i = 0; i < 2; i++) spit(f.x, f.y, 0.26);
        if (p.lit >= 1) {
          // away it goes
          const b = at(p, 0);
          const left = p.x < W / 2;
          const m = Math.max(70, (W - 640) / 2 - 60);
          const tx = p.aim
            ? p.aim.x
            : phone
              ? W * (0.2 + r() * 0.6)
              : r() < 0.5
                ? 40 + r() * m
                : W - 40 - r() * m;
          const ty = p.aim ? p.aim.y : H * (0.14 + r() * 0.3);
          flying.push({
            x: b.x + Math.sin(p.a) * LEN,
            y: b.y - Math.cos(p.a) * LEN,
            a: p.a,
            a0: p.a,
            x0: b.x,
            y0: b.y,
            tx,
            ty,
            n: p.n,
            l: 0,
            T: 0.75 + Math.hypot(tx - p.x, H - ty) / 1500,
          });
          p.lit = 0;
          p.rest = 2.6;
          p.aim = undefined;
        }
      }
      for (let i = flying.length; i--;) {
        // A slow start, a long pull, and a lean toward where it's going
        const f = flying[i]!;
        f.l += dt;
        const u = clamp(f.l / f.T);
        const e = u * u * (2.1 - 1.1 * u);
        const sx = f.x;
        const sy = f.y;
        const hx = f.x0 + Math.sin(f.a0) * LEN;
        const hy = f.y0 - Math.cos(f.a0) * LEN;
        const mx = lerp(hx, f.tx, 0.12) + Math.sin(f.a0) * 90;
        const my = lerp(hy, f.ty, 0.62);
        f.x =
          (1 - e) ** 2 * hx +
          2 * (1 - e) * e * mx +
          e * e * f.tx +
          Math.sin(f.l * 16) * 1.6 * u;
        f.y = (1 - e) ** 2 * hy + 2 * (1 - e) * e * my + e * e * f.ty;
        if (Math.hypot(f.x - sx, f.y - sy) > 0.8) {
          let d = Math.atan2(f.x - sx, sy - f.y) - f.a;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          f.a += d * 0.2;
        }
        const bx = f.x - Math.sin(f.a) * (CH + BH);
        const by = f.y + Math.cos(f.a) * (CH + BH);
        for (let k = 0; k < 5; k++) {
          const v = 130 + r() * 260;
          const a = f.a + Math.PI + (r() - 0.5) * 0.5;
          sparks.push({
            x: bx,
            y: by,
            px: bx,
            py: by,
            vx: Math.sin(a) * v,
            vy: -Math.cos(a) * v,
            l: 0,
            T: 0.2 + r() * 0.5,
            c: (r() * 3) | 0,
            fork: r() < 0.1,
            w: 1 + r() * 1.3,
          });
        }
        if (u >= 1) {
          burst(f.tx, f.ty, (kind + f.n) % FIRE.length, kind % 4);
          flying.splice(i, 1);
        }
      }
      for (let i = sparks.length; i--;) {
        const s = sparks[i]!;
        s.l += dt;
        s.px = s.x;
        s.py = s.y;
        const d = Math.exp(-dt * 5);
        s.vx *= d;
        s.vy = s.vy * d + 260 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.l > s.T) {
          if (s.fork)
            for (let k = 0; k < 4; k++) {
              const a = Math.atan2(s.vy, s.vx) + (r() - 0.5) * 2.6;
              const v = 60 + r() * 150;
              sparks.push({
                x: s.x,
                y: s.y,
                px: s.x,
                py: s.y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                l: 0,
                T: 0.06 + r() * 0.12,
                c: 0,
                fork: false,
                w: 0.9,
              });
            }
          sparks.splice(i, 1);
        }
      }
      for (let i = fire.length; i--;) {
        const s = fire[i]!;
        s.trail.push(s.x, s.y);
        if (s.trail.length > 26) s.trail.splice(0, 2);
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.g;
        s.x += s.vx;
        s.y += s.vy;
        if (++s.life > s.T) {
          if (s.crackle && fire.length < 420)
            for (let k = 0; k < 6; k++) {
              const a = r() * TAU;
              const v = 0.85 + r() * 1.5;
              fire.push({
                x: s.x,
                y: s.y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                drag: 0.95,
                g: 0.032,
                life: 0,
                T: 28 + r() * 16,
                c: (s.c + 1) % FIRE.length,
                size: 1.5,
                strobe: true,
                trail: [],
              });
            }
          fire.splice(i, 1);
        }
      }
      for (let i = flashes.length; i--;)
        if ((flashes[i]!.l += dt * 3.4) > 1) flashes.splice(i, 1);
    },
    down(x, y) {
      const [near] = stand
        .filter(isReady)
        .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
      if (!near) return;
      near.lit = 0.55;
      if (y < H - 120) near.aim = { x, y: Math.max(40, y) };
    },
    pose() {
      auto = 99;
      if (phone) burst(W * 0.74, H * 0.3, 0, 1);
      else {
        burst(W * 0.115, H * 0.26, 0, 1);
        burst(W * 0.885, H * 0.2, 1, 0);
        burst(W * 0.87, H * 0.55, 2, 2);
      }
      for (let i = 0; i < 28; i++) this.step(1 / 60, 0);
      clock = 0;
      auto = 6;
    },
    draw(c, air) {
      // Glow on the page around whatever burns
      const fl = 0.86 + 0.14 * noise(clock * 18, 1);
      glow(
        air,
        stick.x,
        stick.y,
        phone ? 60 : 95,
        dark ? [255, 176, 84] : [255, 206, 120],
        0.5 * fl,
      );
      for (const f of flashes)
        glow(
          air,
          f.x,
          f.y,
          f.r * (0.7 + f.l * 1.4),
          FIRE[f.c]!,
          (1 - f.l) * (dark ? 0.7 : 0.45),
        );
      for (const f of flying)
        glow(
          air,
          f.x - Math.sin(f.a) * (CH + BH + 10),
          f.y + Math.cos(f.a) * (CH + BH + 10),
          80,
          [255, 176, 84],
          0.5,
        );
      c.lineCap = "round";
      c.lineJoin = "round";
      const lighter = dark ? "lighter" : "source-over";
      c.globalCompositeOperation = lighter;
      // Shells
      for (const s of fire) {
        const k = 1 - s.life / s.T;
        const rgb = FIRE[s.c]!;
        const fk =
          s.strobe && k < 0.45 ? (Math.sin(s.life * 2.2) > 0 ? 1 : 0.16) : 1;
        const al = k ** 1.35 * (dark ? 0.96 : 0.88) * fk;
        const T = s.trail;
        const n = T.length / 2;
        if (n > 1) {
          if (dark) {
            c.strokeStyle = rgba(rgb, al * 0.28);
            c.lineWidth = s.size * 2.6 * (0.4 + 0.6 * k);
            c.beginPath();
            c.moveTo(T[0]!, T[1]!);
            for (let j = 1; j < n; j++) c.lineTo(T[j * 2]!, T[j * 2 + 1]!);
            c.stroke();
          }
          for (let j = 1; j < n; j += 2) {
            const e = Math.min(n - 1, j + 1);
            const sg = e / n;
            c.strokeStyle = rgba(rgb, al * sg * 0.9);
            c.lineWidth = s.size * sg * (0.48 + 0.52 * k);
            c.beginPath();
            c.moveTo(T[j * 2 - 2]!, T[j * 2 - 1]!);
            c.lineTo(T[j * 2]!, T[j * 2 + 1]!);
            c.lineTo(T[e * 2]!, T[e * 2 + 1]!);
            c.stroke();
          }
        }
        c.fillStyle = dark
          ? rgba([255, 253, 240], al)
          : rgba(rgb, Math.min(1, al * 1.1));
        c.beginPath();
        c.arc(s.x, s.y, s.size * 0.68 * (0.45 + 0.55 * k), 0, TAU);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
      // Rockets, standing and flying
      const put = (n: number, x: number, y: number, angle: number) => {
        const s = art[n]!;
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.shadowColor = dark ? "rgba(0,0,0,.5)" : "rgba(40,30,60,.22)";
        c.shadowBlur = 5 * S.dpr;
        c.shadowOffsetX = 2 * S.dpr;
        c.shadowOffsetY = 2 * S.dpr;
        c.drawImage(s.el, -s.w / 2, -TOP, s.w, s.h);
        c.restore();
      };
      for (const p of stand)
        if (p.rest <= 0) {
          const h = at(p, LEN);
          const m = clamp(1 - p.lit);
          c.strokeStyle = dark ? "#b7a98f" : "#6d5c46";
          c.lineWidth = 1.6;
          c.beginPath();
          for (let u = 0; u <= m + 0.001; u += 0.1) {
            const f = fuse(p, u, clock);
            c[u ? "lineTo" : "moveTo"](f.x, f.y);
          }
          c.stroke();
          put(p.n, h.x, h.y, p.a);
        }
      for (const f of flying) put(f.n, f.x, f.y, f.a);
      // The sparkler: a wire, burnt halfway down
      const wire = (width: number, color: string, to: number, side = 0) => {
        const from = to < 1 ? 0.03 : 0;
        c.lineWidth = width;
        c.strokeStyle = color;
        c.beginPath();
        c.moveTo(stick.x + 5 * from + side, lerp(stick.y, H + 4, from));
        c.lineTo(stick.x + 5 * to + side, lerp(stick.y, H + 4, to));
        c.stroke();
      };
      wire(1.5, dark ? "#8d8a86" : "#8a8580", 1);
      wire(3.4, dark ? "#6f6a66" : "#5f5a56", 0.55);
      wire(1, "rgba(255,255,255,.28)", 0.55, -0.8);
      sign.draw(c);
      // Sparks, each a short streak
      c.globalCompositeOperation = lighter;
      for (const s of sparks) {
        const k = 1 - s.l / s.T;
        c.strokeStyle = rgba(HOT[s.c]!, clamp(k * 1.6));
        c.lineWidth = s.w * (0.5 + 0.5 * k);
        c.beginPath();
        c.moveTo(s.x - (s.x - s.px) * 2.8, s.y - (s.y - s.py) * 2.8);
        c.lineTo(s.x, s.y);
        c.stroke();
      }
      const R = 6 * fl * (phone ? 0.8 : 1);
      const { x, y } = stick;
      glow(c, x, y, R * 2.6, dark ? [255, 220, 150] : [255, 176, 40], 0.95);
      glow(c, x, y, R, [255, 255, 246], 1);
      c.globalCompositeOperation = "source-over";
    },
  };
}
