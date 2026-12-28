// Christmas. A real fir stands in the corner, bough by bough. Snow settles on
// it. A click anywhere throws a glass ornament onto the tree; brushing the tree
// shakes the snow off. The twelfth ornament lights the star.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  smooth,
  mix,
  seeded,
  noise,
  makeGlow,
  shade,
  rgba,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

interface Bough {
  x: number;
  y: number;
  /** Which way it points: -1 left to 1 right, and -1 away to 1 near. */
  side: number;
  z: number;
  len: number;
  dir: number;
  droop: number;
  /** Which drawing it is, and how dark. */
  v: number;
  tone: number;
  /** How far it is bent, and how fast that changes. */
  a: number;
  va: number;
  /** How much snow lies on it, 0 to 1. */
  snow: number;
  ph: number;
}

/** An ornament on the tree. */
interface Ball {
  n: number;
  x: number;
  y: number;
  r: number;
  color: RGB;
  a: number;
  va: number;
  bough: Bough;
  kind: number;
}

/** An ornament on its way there. */
interface Toss {
  n: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  T: number;
  r: number;
  color: RGB;
  lift: number;
  kind: number;
}

/** Snow that falls off a bough. */
interface Dust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  T: number;
}

export function tree(S: Stage): Scene {
  const { W, H, dark } = S;
  const glow = makeGlow(S);
  const r = seeded(12);
  const th = S.phone ? 172 : clamp(H * 0.46, 250, 340);
  const half = th * 0.335;
  const tx = S.phone ? 14 + half : clamp(W * 0.035, 20, 60) + half;
  const k = th / 320;
  // The snow on the ground: low and uneven, deepest around the tree.
  const pile = (x: number) =>
    (S.phone ? 0.75 : 1) *
    (20 +
      9 * Math.sin(x * 0.006 + 1.1) +
      5 * Math.sin(x * 0.017 + 4) +
      14 * Math.exp(-(((x - tx) / (half * 1.2)) ** 2)));
  const base = H - pile(tx) + 2 * k;
  const top = base - th;
  // One bough, drawn needle by needle, in a few versions.
  const BL = 120;
  const drawBough = (seed: number, tone: number, snow = false) => {
    const s = S.canvas(BL + 26, 84);
    const c = s.c;
    const q = seeded(seed);
    c.translate(6, 34);
    c.lineCap = "round";
    const stem = (u: number) =>
      [u * BL, 10 * Math.sin(u * 2.2) * u + u * u * 6] as const;
    const cols: RGB[] = [
      [14, 58, 38],
      [22, 84, 52],
      [38, 112, 66],
      [70, 142, 86],
    ];
    const needles = (
      x: number,
      y: number,
      ang: number,
      len: number,
      dens: number,
      light: number,
    ) => {
      for (let i = 0; i < dens; i++) {
        const u = i / dens;
        const X = x + Math.cos(ang) * len * u;
        const Y = y + Math.sin(ang) * len * u;
        const L = (9.5 - 3.5 * u) * (0.75 + q() * 0.5);
        const side = i % 2 ? 1 : -1;
        const a = ang + side * (0.62 + q() * 0.35);
        const col: RGB = mix(
          cols[clamp((light + q() * 1.5) | 0, 0, 2)]!,
          cols[clamp(((light + q() * 1.5) | 0) + 1, 0, 3)]!,
          q(),
        );
        c.strokeStyle = rgba(mix(col, [6, 26, 20], tone));
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(X, Y);
        c.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L);
        c.stroke();
      }
    };
    if (!snow) {
      const twigs = Array.from({ length: 10 }, (_, i) => (i + 1) / 11);
      for (const pass of [0, 1])
        for (const u of twigs)
          for (const side of [-1, 1]) {
            const [x, y] = stem(u * 0.94);
            const L = (34 * (1 - u) + 11) * (0.85 + q() * 0.3);
            const a = side * (0.62 + q() * 0.16) + 0.16;
            if (pass === 0) {
              c.strokeStyle = rgba(mix([62, 44, 28], [6, 26, 20], tone));
              c.lineWidth = 1.1;
              c.beginPath();
              c.moveTo(x, y);
              c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
              c.stroke();
            }
            needles(x, y, a, L, (L * 1.25) | 0, pass + (side < 0 ? 0.5 : 0));
          }
      for (let i = 0; i < 90; i++) {
        const u = i / 90;
        const [x, y] = stem(u);
        needles(x, y, 0.15 + u * 0.1, 4, 2, 1.3);
      }
      const [ex, ey] = stem(1);
      needles(ex - 6, ey - 1, 0.2, 13, 18, 1.8);
    } else {
      // Snow lies on the upper side, in lumps.
      const lump = (x: number, y: number, w: number, h: number) => {
        const [light, deep]: [RGB, RGB] = dark
          ? [
              [226, 236, 248],
              [142, 166, 196],
            ]
          : [
              [255, 255, 255],
              [182, 204, 226],
            ];
        c.fillStyle = shade(
          c.createLinearGradient(0, y - h, 0, y + h * 0.7),
          [0, rgba(mix(light, [90, 110, 130], tone * 0.8))],
          [1, rgba(mix(deep, [70, 90, 110], tone * 0.8))],
        );
        c.beginPath();
        c.ellipse(x, y, w, h, 0.12, 0, TAU);
        c.fill();
      };
      for (let i = 0; i < 15; i++) {
        const u = 0.1 + (i / 15) * 0.86;
        const [x, y] = stem(u);
        const sp = (1 - u) * 13 + 3;
        if (q() < 0.2) continue;
        for (let j = 0; j < 4; j++)
          lump(
            x + (q() - 0.5) * 12,
            y - 4 - q() * sp * 1.1,
            3 + q() * 5.5,
            2 + q() * 2.4,
          );
      }
    }
    return s;
  };
  // In the shade behind the trunk, beside it, and in front of it
  const sprites = [0.62, 0.34, 0.08].map((tone, i) =>
    [0, 1, 2].map((v) => ({
      green: drawBough(40 + i * 7 + v, tone),
      snow: drawBough(90 + i * 7 + v, tone, true),
    })),
  );
  // The boughs all around the trunk, the far ones first.
  const boughs: Bough[] = [];
  const LEVELS = 17;
  for (let l = 0; l < LEVELS; l++) {
    const u = (l + 0.4) / LEVELS;
    const y = top + th * (0.05 + u * 0.82);
    const reach = half * (0.1 + 0.98 * u ** 0.86);
    const count = Math.round(5 + u * 7);
    const twist = l * 2.4;
    for (let i = 0; i < count; i++) {
      const az = twist + (i / count) * TAU + (r() - 0.5) * 0.35;
      const side = Math.sin(az);
      const z = Math.cos(az);
      const len = reach * (0.86 + r() * 0.24);
      boughs.push({
        x: tx + side * 2,
        y: y + (r() - 0.5) * th * 0.02,
        side,
        z,
        len,
        dir: side < 0 ? -1 : 1,
        droop:
          lerp(-0.42, 0.2, u) +
          (r() - 0.5) * 0.12 +
          (z > 0 ? z * 0.42 : z * -0.15),
        v: (r() * 3) | 0,
        tone: z < -0.3 ? 0 : z < 0.35 ? 1 : 2,
        a: 0,
        va: 0,
        snow: 0.3 + r() * 0.55,
        ph: r() * TAU,
      });
    }
    // Those that point at the viewer fill the middle.
    if (l > 1)
      for (const d of [-1, 1])
        boughs.push({
          x: tx + (r() - 0.5) * reach * 0.5,
          y: y - th * 0.012 + r() * th * 0.02,
          side: 0.5,
          z: 0.86 + r() * 0.1,
          len: (reach * 0.62 + th * 0.03) * (u > 0.86 ? 0.75 : 1),
          dir: d,
          droop: (0.8 + r() * 0.7) * (u > 0.86 ? 0.45 : 1),
          v: (r() * 3) | 0,
          tone: 2,
          a: 0,
          va: 0,
          snow: 0.2 + r() * 0.35,
          ph: r() * TAU,
        });
  }
  boughs.sort((a, b) => a.z - b.z || a.y - b.y);
  // How much of its length shows
  const spread = (b: Bough) => Math.max(0.5, Math.abs(b.side));
  // A spot along it
  const tip = (b: Bough, f: number) => {
    const L = b.len * spread(b) * f;
    const an = b.droop + b.a;
    return [
      b.x + b.dir * Math.cos(an) * L,
      b.y + Math.sin(an) * L + 6 * k * f,
    ] as const;
  };
  // Lights: a string that winds down around the tree.
  const COLORS: RGB[] = [
    [255, 196, 92],
    [255, 92, 82],
    [92, 200, 255],
    [120, 226, 140],
    [255, 196, 92],
    [255, 130, 190],
  ];
  const lights: {
    x: number;
    y: number;
    z: number;
    c: RGB;
    ph: number;
    sp: number;
  }[] = [];
  for (let i = 0; i < 46; i++) {
    const u = 0.1 + (i / 46) * 0.84;
    const az = i * 0.92;
    const z = Math.cos(az);
    if (z < -0.1) continue;
    const R = half * (0.1 + 0.98 * u ** 0.86) * 0.8;
    lights.push({
      x: tx + Math.sin(az) * R,
      y: top + th * (0.07 + u * 0.88) + 5 * k + z * 7 * k,
      z,
      c: COLORS[i % 6]!,
      ph: r() * TAU,
      sp: 0.5 + r() * 0.7,
    });
  }
  // Glass ornaments. Each hangs from a bough and swings.
  const GLASS: RGB[] = [
    [196, 24, 44],
    [226, 168, 58],
    [22, 122, 128],
    [214, 222, 232],
    [150, 34, 92],
    [40, 84, 168],
  ];
  const spots: { x: number; y: number }[] = [];
  // Each new spot is the one farthest from those before it, so they never
  // bunch up.
  for (let i = 0; i < 22; i++) {
    let pick = { x: tx, y: top };
    let far = -1;
    for (let j = 0; j < 60; j++) {
      const u = 0.17 + 0.77 * r() ** 0.72;
      const w = half * (0.1 + 0.98 * u ** 0.86) * 0.8;
      const p = { x: tx + (r() * 2 - 1) * w, y: top + th * (0.05 + u * 0.84) };
      let d = 1e9;
      for (const q of spots)
        d = Math.min(d, Math.hypot(q.x - p.x, (q.y - p.y) * 0.9));
      if (d > far) {
        far = d;
        pick = p;
      }
    }
    spots.push(pick);
  }
  const balls: Ball[] = [];
  const flying: Toss[] = [];
  const powder: Dust[] = [];
  const flakes: { x: number; y: number; near: number; ph: number }[] = [];
  let thrown = 0;
  let star = 0;
  let starOn = false;
  let ambient = 3;
  const radius = (n: number) => (n % 5 === 3 ? 7.2 : 8.8) * (0.55 + 0.5 * k);
  const hang = (n: number, instant = false) => {
    const s = spots[n % spots.length]!;
    const old = balls.findIndex((b) => b.n === n % spots.length);
    if (old >= 0) balls.splice(old, 1);
    let near = boughs[0]!;
    let best = 1e9;
    for (const b of boughs)
      if (b.z > -0.2) {
        const [bx, by] = tip(b, 0.8);
        const d = (bx - s.x) ** 2 + (by - s.y) ** 2;
        if (d < best) {
          best = d;
          near = b;
        }
      }
    balls.push({
      n: n % spots.length,
      x: s.x,
      y: s.y,
      r: radius(n),
      color: GLASS[n % 6]!,
      a: instant ? 0 : 0.7 * (r() < 0.5 ? -1 : 1),
      va: 0,
      bough: near,
      kind: n % 4,
    });
    if (!instant) {
      near.va += 1.6;
      near.snow *= 0.3;
      dust(s.x, s.y - 4, 7);
    }
    if (balls.length >= 12) starOn = true;
  };
  const toss = (x: number, y: number) => {
    const n = thrown++;
    const s = spots[n % spots.length]!;
    const far = Math.hypot(s.x - x, s.y - y);
    const T = clamp(far / 900, 0.35, 0.95);
    flying.push({
      n,
      x0: x,
      y0: y,
      x1: s.x,
      y1: s.y + radius(n) + 5,
      t: 0,
      T,
      r: radius(n),
      color: GLASS[n % 6]!,
      lift: 40 + far * 0.18,
      kind: n % 4,
    });
  };
  const dust = (x: number, y: number, count: number, vx = 0) => {
    for (let i = 0; i < count && powder.length < 420; i++)
      powder.push({
        x: x + (r() - 0.5) * 22 * k,
        y: y + (r() - 0.5) * 6,
        vx: vx + (r() - 0.5) * 26,
        vy: r() * 14,
        r: 0.7 + r() * 1.9,
        life: 0,
        T: 0.9 + r() * 1.3,
      });
  };
  for (let i = 0; i < W / 20; i++) {
    const near = r();
    flakes.push({ x: r() * W, y: r() * H, near, ph: r() * TAU });
  }

  const drawBall = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    R: number,
    col: RGB,
    kind: number,
    a = 0,
  ) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.fillStyle = "#c9a24a";
    c.beginPath();
    c.roundRect(-R * 0.26, -R * 1.24, R * 0.52, R * 0.36, 1);
    c.fill();
    c.strokeStyle = "#8d6c24";
    c.lineWidth = 0.7;
    c.stroke();
    c.fillStyle = shade(
      c.createRadialGradient(-R * 0.32, -R * 0.4, R * 0.08, 0, 0, R * 1.02),
      [0, rgba(mix(col, [255, 255, 255], 0.7))],
      [0.22, rgba(mix(col, [255, 255, 255], 0.16))],
      [0.62, rgba(mix(col, [0, 0, 0], 0.12))],
      [0.9, rgba(mix(col, [0, 0, 0], 0.55))],
      [1, rgba(mix(col, [255, 255, 255], 0.12))],
    );
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.fill();
    c.save();
    c.clip();
    if (kind === 1) {
      c.strokeStyle = "rgba(255,246,224,.75)";
      c.lineWidth = R * 0.13;
      for (const yy of [-0.12, 0.2]) {
        c.beginPath();
        c.ellipse(0, R * yy, R, R * 0.26, 0, 0.05, Math.PI - 0.05);
        c.stroke();
      }
      c.fillStyle = "rgba(255,246,224,.85)";
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.arc(i * R * 0.38, R * (0.32 - i * i * 0.026), R * 0.07, 0, TAU);
        c.fill();
      }
    }
    if (kind === 2) {
      c.strokeStyle = "rgba(255,255,255,.34)";
      c.lineWidth = R * 0.1;
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.ellipse(
          0,
          0,
          Math.abs(i) * R * 0.42 + 0.01,
          R,
          0,
          i < 0 ? Math.PI / 2 : -Math.PI / 2,
          i < 0 ? Math.PI * 1.5 : Math.PI / 2,
        );
        c.stroke();
      }
    }
    // Light from the string below, and a window's reflection above.
    c.fillStyle = shade(
      c.createRadialGradient(
        R * 0.25,
        R * 0.75,
        0,
        R * 0.25,
        R * 0.75,
        R * 0.8,
      ),
      [0, "rgba(255,206,130,.24)"],
      [1, "rgba(255,206,130,0)"],
    );
    c.fillRect(-R, -R, R * 2, R * 2);
    c.restore();
    c.fillStyle = "rgba(255,255,255,.88)";
    c.beginPath();
    c.ellipse(-R * 0.36, -R * 0.44, R * 0.2, R * 0.12, -0.7, 0, TAU);
    c.fill();
    c.restore();
  };
  const drawStar = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    R: number,
    on: number,
  ) => {
    glow(c, x, y, R * (4.2 + on), [255, 206, 96], on * (dark ? 0.75 : 0.5));
    glow(c, x, y, R * 2, [255, 236, 180], on * 0.8);
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const b = ((i + 1) * Math.PI) / 5 - Math.PI / 2;
      const ra = i % 2 ? R * 0.42 : R;
      const rb = i % 2 ? R : R * 0.42;
      const lit = 0.5 + 0.5 * Math.cos(a + (i % 2 ? 2.6 : 0.6));
      c.fillStyle = rgba(
        mix(
          mix([150, 108, 40], [224, 178, 84], lit),
          mix([255, 196, 70], [255, 246, 214], lit),
          on,
        ),
      );
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * ra, Math.sin(a) * ra);
      c.lineTo(Math.cos(b) * rb, Math.sin(b) * rb);
      c.closePath();
      c.fill();
    }
    c.restore();
  };
  const sx = S.phone ? W - 178 : W * 0.945 - 164;
  const sign = makeBoard(S, "Merry Christmas!", {
    x: sx,
    post: pile(sx + 81) + (S.phone ? 22 : 28),
    tilt: -2,
    foot: pile(sx + 81) - 2,
  });
  // A cap of snow along the top of the board.
  const cap = S.canvas(sign.w + 8, 16);
  {
    const c = cap.c;
    const q = seeded(5);
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, 0, 12),
      [0, dark ? "#e6eef8" : "#ffffff"],
      [1, dark ? "#a9bdd6" : "#c3d5e6"],
    );
    c.beginPath();
    c.moveTo(2, 11);
    for (let x = 2; x <= sign.w - 14; x += 3)
      c.lineTo(
        x,
        6.5 -
          3.6 *
            Math.sin(clamp((x - 2) / 14) * 1.57) *
            (0.75 + 0.35 * noise(x * 0.06, 3)),
      );
    c.quadraticCurveTo(sign.w - 10, 8, sign.w - 12, 11);
    for (let x = sign.w - 14; x > 2; x -= 9)
      c.quadraticCurveTo(x - 4.5, 12 + q() * 2.6, x - 9, 10.6);
    c.fill();
  }

  const inTree = (x: number, y: number) =>
    y > top && y < base && Math.abs(x - tx) < half * (0.12 + (y - top) / th);
  return {
    close: sign.close,
    step(dt, t) {
      for (const b of boughs) {
        const wind =
          Math.sin(t * 0.7 + b.y * 0.012) * 0.01 +
          Math.sin(t * 1.9 + b.ph) * 0.004;
        b.va += (-(b.a - wind - b.snow * 0.07) * 70 - b.va * 5.2) * dt;
        b.a += b.va * dt;
        if (Math.abs(b.va) > 1.1 && b.snow > 0.05) {
          const lose = Math.min(b.snow, Math.abs(b.va) * dt * 1.4);
          const [x, y] = tip(b, 0.3 + r() * 0.65);
          b.snow -= lose;
          if (r() < lose * 30) dust(x, y - 3, 3, b.va * b.dir * 6);
        } else b.snow = Math.min(1, b.snow + dt * 0.011);
      }
      for (const l of balls) {
        l.va += (-l.a * 26 - l.va * 1.5 + l.bough.va * 2.2) * dt;
        l.a += l.va * dt;
      }
      for (let i = flying.length; i--;) {
        const f = flying[i]!;
        f.t += dt;
        if (f.t >= f.T) {
          flying.splice(i, 1);
          hang(f.n);
        }
      }
      for (let i = powder.length; i--;) {
        const p = powder[i]!;
        p.life += dt;
        p.vy += 46 * dt;
        p.vx *= 0.97;
        p.vy *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life > p.T || p.y > H - pile(p.x) + 3) powder.splice(i, 1);
      }
      for (const f of flakes) {
        f.y += (H / (30 - 15 * f.near)) * dt;
        f.x += Math.cos(t * 0.8 + f.ph) * 9 * dt;
        if (f.y > H - pile(f.x)) {
          f.y = -6;
          f.x = r() * W;
        }
      }
      star += ((starOn ? 1 : 0) - star) * dt * 1.6;
      ambient -= dt;
      if (ambient < 0 && thrown < 6) {
        ambient = 9;
        toss(tx + half + 160, H * 0.62);
      }
    },
    move(x, y, px, py) {
      const v = Math.hypot(x - px, y - py);
      if (v < 1) return;
      for (const b of boughs) {
        const [bx, by] = tip(b, 0.65);
        const d = Math.hypot(bx - x, by - y);
        if (d < 46 * k)
          b.va += clamp(
            ((x - px) * b.dir * 0.02 + (y - py) * 0.11) * (1 - d / (46 * k)),
            -1.6,
            1.6,
          );
      }
      for (const l of balls)
        if (Math.hypot(l.x - x, l.y - y) < 26)
          l.va += clamp((x - px) * -0.12, -2.4, 2.4);
    },
    down(x, y) {
      toss(x, y);
      if (inTree(x, y))
        for (const b of boughs) {
          const d = Math.abs(b.y - y);
          if (d < 70 * k)
            b.va += (1 - d / (70 * k)) * 2.2 * (r() < 0.5 ? -1 : 1);
        }
    },
    pose() {
      for (let i = 0; i < 9; i++) hang(thrown++, true);
      for (let i = 0; i < 90; i++) this.step(1 / 60, i / 60);
      balls.forEach((b) => {
        b.a = 0;
        b.va = 0;
      });
    },
    draw(c, air, t) {
      // Falling snow and the ground are blended with the page.
      for (const f of flakes) {
        air.fillStyle = dark
          ? `rgba(120,128,140,${0.35 + 0.5 * f.near})`
          : `rgba(150,162,178,${0.35 + 0.5 * f.near})`;
        air.beginPath();
        air.arc(f.x, f.y, 1.4 + 1.9 * f.near, 0, TAU);
        air.fill();
      }
      air.fillStyle = shade(
        air.createLinearGradient(0, H - 46, 0, H),
        [0, dark ? "#4a575f" : "#cfdfea"],
        [1, dark ? "#262f34" : "#eef5f9"],
      );
      air.beginPath();
      air.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) air.lineTo(x, H - pile(x));
      air.lineTo(W, H);
      air.fill();
      // Shade under the tree, and its lights on the snow.
      const sh = shade(
        air.createRadialGradient(tx, base + 3, 4, tx, base + 3, half * 1.15),
        [0, dark ? "rgba(255,190,96,.20)" : "rgba(96,122,150,.42)"],
        [1, dark ? "rgba(255,190,96,0)" : "rgba(96,122,150,0)"],
      );
      air.save();
      air.translate(0, base + 3);
      air.scale(1, 0.2);
      air.translate(0, -base - 3);
      air.fillStyle = sh;
      air.fillRect(tx - half * 1.3, base - half * 1.3, half * 2.6, half * 2.6);
      air.restore();
      if (dark) glow(air, tx, top + th * 0.6, th * 0.8, [255, 176, 92], 0.1);

      // Trunk
      c.fillStyle = shade(
        c.createLinearGradient(tx - 7 * k, 0, tx + 7 * k, 0),
        [0, "#5d4029"],
        [0.4, "#7a563a"],
        [1, "#2f1f13"],
      );
      c.fillRect(tx - 6 * k, base - th * 0.12, 12 * k, th * 0.12);
      for (const b of boughs) {
        const sp = sprites[b.tone]![b.v]!;
        const sx = (b.len / BL) * spread(b) * b.dir;
        const sy = Math.max(0.5, (b.len / BL) * 0.92) * (b.z > 0.5 ? 1.12 : 1);
        c.save();
        c.translate(b.x, b.y);
        c.rotate((b.droop + b.a) * b.dir);
        c.scale(sx, sy);
        c.drawImage(sp.green.el, -6, -34, sp.green.w, sp.green.h);
        if (b.snow > 0.03) {
          c.globalAlpha = smooth(0, 0.4, b.snow);
          const hh = 0.55 + 0.45 * b.snow;
          c.translate(0, (1 - hh) * 4);
          c.scale(1, hh);
          c.drawImage(sp.snow.el, -6, -34, sp.snow.w, sp.snow.h);
        }
        c.restore();
      }
      for (const l of lights) {
        const on = 0.62 + 0.38 * Math.sin(t * l.sp * 1.6 + l.ph);
        if (dark) c.globalCompositeOperation = "lighter";
        glow(
          c,
          l.x,
          l.y,
          (dark ? 24 : 15) * k * (0.7 + 0.4 * on),
          l.c,
          on * (dark ? 0.7 : 0.75),
        );
        c.globalCompositeOperation = "source-over";
        c.fillStyle = rgba(mix(l.c, [255, 255, 255], 0.35 * on));
        c.beginPath();
        c.ellipse(l.x, l.y, 2.3 * k + 0.4, 3.2 * k + 0.4, 0, 0, TAU);
        c.fill();
      }
      for (const l of balls) {
        const x = l.x + Math.sin(-l.a) * (l.r + 6);
        const y = l.y + Math.cos(l.a) * (l.r + 6) + l.bough.a * 6;
        c.strokeStyle = "rgba(214,186,120,.9)";
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(l.x, l.y - 2 + l.bough.a * 6);
        c.lineTo(x + Math.sin(l.a) * l.r * 1.2, y - Math.cos(l.a) * l.r * 1.2);
        c.stroke();
        drawBall(c, x, y, l.r, l.color, l.kind, l.a);
      }
      drawStar(
        c,
        tx,
        top + 3 * k,
        15 * k,
        star * (0.93 + 0.07 * Math.sin(t * 2.1)),
      );
      for (const p of powder) {
        c.fillStyle = dark
          ? `rgba(214,228,244,${(1 - p.life / p.T) * 0.9})`
          : `rgba(150,176,204,${(1 - p.life / p.T) * 0.85})`;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, TAU);
        c.fill();
      }
      for (const f of flying) {
        const u = f.t / f.T;
        const e = u * (2 - u) * 0.35 + u * 0.65;
        const x = lerp(f.x0, f.x1, e);
        const y = lerp(f.y0, f.y1, e) - Math.sin(u * Math.PI) * f.lift;
        drawBall(
          c,
          x,
          y,
          f.r * (1 + 0.25 * Math.sin(u * Math.PI)),
          f.color,
          f.kind,
          u * 5,
        );
      }
      sign.draw(c, (c, w, h) =>
        c.drawImage(cap.el, -w / 2, -h / 2 - 8, cap.w, cap.h),
      );
    },
  };
}
