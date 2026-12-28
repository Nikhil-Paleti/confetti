// Halloween. A pumpkin you carve yourself. Drag across it to cut: the piece
// falls out, and the candle inside throws the shape you cut across the page.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  smooth,
  mix,
  seeded,
  noise,
  fbm,
  makeGlow,
  shade,
  rgba,
  type RGB,
  type Stage,
  type Surface,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

type Point = readonly [x: number, y: number];

/** A piece that has been cut out, falling. */
interface Piece {
  s: Surface;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  l: number;
  rad: number;
}

export function pumpkin(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(1031);
  const glow = makeGlow(S);
  const RX = phone ? 82 : clamp(W * 0.1, 104, 142);
  const RY = RX * 0.8;
  const PX = phone ? W - RX - 14 : W - RX - clamp(W * 0.055, 26, 84);
  const PY = H - RY * 0.93 - (phone ? 8 : 12);
  const PW = RX * 2.3;
  const PH = RY * 2.5;
  const OY = PH * 0.55;
  const pit = (c: CanvasRenderingContext2D) => c.translate(PW / 2, OY);
  // The skin: a real solid, solved pixel by pixel, with ribs that dip in at
  // the top.
  const ribs = 11;
  const TILT = 0.3;
  const ct = Math.cos(TILT);
  const st = Math.sin(TILT);
  // Below 1 is inside.
  const solid = (x: number, y: number, z: number) => {
    const Y = y * ct - z * st;
    const Z = y * st + z * ct;
    const l = Math.hypot(x, Y, Z);
    const s = Y / l;
    const ph = Math.atan2(x, Z) + 0.12;
    const f = Math.abs((((((ph * ribs) / TAU) % 1) + 1) % 1) - 0.5) * 2;
    const wall = Math.sqrt(1 - Math.min(1, s * s));
    return (
      l /
      ((1 - 0.1 * Math.exp(-(((1 - f) / 0.34) ** 2)) * (0.35 + 0.65 * wall)) *
        (1 -
          0.4 * Math.exp(-(1 + s) / 0.075) -
          0.16 * Math.exp(-(1 - s) / 0.07)) *
        (1 + 0.012 * Math.sin(ph * 3 + 1)))
    );
  };
  const skin = S.canvas(PW, PH);
  const inside = S.canvas(PW, PH);
  const flesh = S.canvas(PW, PH);
  const dim = S.canvas(PW, PH);
  {
    const w = skin.el.width;
    const h = skin.el.height;
    const im = skin.c.createImageData(w, h);
    const fl = skin.c.createImageData(w, h);
    const d = S.dpr;
    const L = [-0.5, -0.62, 0.6] as const;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = ((i + 0.5) / d - PW / 2) / RX;
        const y = ((j + 0.5) / d - OY) / RY;
        if (x * x + y * y > 1.12) continue;
        let z0 = 1.1;
        let hit = false;
        for (let k = 0; k < 16; k++) {
          if (solid(x, y, z0) < 1) {
            hit = true;
            break;
          }
          z0 -= 0.075;
        }
        if (!hit) continue;
        let lo = z0;
        let hi = z0 + 0.075;
        for (let k = 0; k < 6; k++) {
          const m = (lo + hi) / 2;
          if (solid(x, y, m) < 1) lo = m;
          else hi = m;
        }
        const z = (lo + hi) / 2;
        const e = 0.02;
        const f0 = solid(x, y, z);
        let nx = solid(x + e, y, z) - f0;
        let ny = solid(x, y + e, z) - f0;
        let nz = solid(x, y, z + e) - f0;
        const l = Math.hypot(nx, ny, nz);
        nx /= l;
        ny /= l;
        nz /= l;
        const Y = y * ct - z * st;
        const Z = y * st + z * ct;
        const ph = Math.atan2(x, Z) + 0.12;
        const f = Math.abs((((((ph * ribs) / TAU) % 1) + 1) % 1) - 0.5) * 2;
        const n = fbm(ph * 7, Y * 5, 4) - 0.5;
        const streak = noise(ph * 46, Y * 3) - 0.5;
        const spot = noise(x * 60 + 9, y * 60) > 0.84 ? 1 : 0;
        const dif = clamp(nx * L[0] + ny * L[1] + nz * L[2]);
        const sp = clamp(nx * -0.3 + ny * -0.5 + nz * 0.81) ** 26;
        const sky = clamp(0.5 - ny * 0.5);
        let c: RGB = mix(
          [226, 106, 16],
          [250, 156, 44],
          clamp(f * 0.9 + n * 1.1),
        );
        c = mix(
          c,
          [178, 66, 10],
          clamp((1 - f) ** 2 * 0.9 + (Y > 0 ? Y * 0.25 : 0)),
        );
        c = mix(c, [255, 190, 90], clamp(streak * 0.5));
        if (spot) c = mix(c, [150, 64, 14], 0.3);
        if (Y < -0.72) c = mix(c, [128, 104, 40], smooth(-0.72, -0.9, Y) * 0.7);
        const lit = dark
          ? 0.2 + dif * 0.5 + sky * 0.07
          : 0.52 + dif * 0.66 + sky * 0.12;
        const o = (j * w + i) * 4;
        const tone = dark ? [0.92, 0.94, 1.1] : [1, 0.98, 0.98];
        for (let q = 0; q < 3; q++)
          im.data[o + q] = c[q]! * lit * tone[q]! + sp * (dark ? 46 : 96);
        im.data[o + 3] = 255;
        fl.data.set([236, 168, 82, 255], o);
      }
    skin.c.putImageData(im, 0, 0);
    flesh.c.putImageData(fl, 0, 0);
    const g = inside.c;
    pit(g);
    g.fillStyle = shade(
      g.createRadialGradient(0, RY * 0.16, 2, 0, RY * 0.05, RX * 0.98),
      [0, "#fff6c8"],
      [0.22, "#ffdc78"],
      [0.55, "#ff9e2c"],
      [1, "#b4430a"],
    );
    g.beginPath();
    g.ellipse(0, 0, RX * 0.97, RY * 0.97, 0, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(170,60,8,.2)";
    for (let i = 0; i < 40; i++) {
      g.lineWidth = 1 + r() * 2;
      const x = (r() - 0.5) * RX * 1.8;
      g.beginPath();
      g.moveTo(x, -RY * 0.8);
      g.quadraticCurveTo(x * 1.2 + (r() - 0.5) * 20, 0, x * 0.9, RY * 0.8);
      g.stroke();
    }
    g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(skin.el, 0, 0, PW, PH);
    const m = dim.c;
    m.drawImage(skin.el, 0, 0, PW, PH);
    m.globalCompositeOperation = "source-in";
    m.fillStyle = "rgb(120,34,4)";
    m.fillRect(0, 0, PW, PH);
  }
  // The stem: five ridges that twist as they rise
  const stem = S.canvas(RX * 0.9, RY * 0.95);
  {
    const c = stem.c;
    const w = RX * 0.9;
    const h = RY * 0.95;
    c.translate(w * 0.42, h * 0.86);
    const k = RX / 142;
    const at = (u: number) =>
      [
        u * u * 34 * k,
        -u * h * 0.72,
        lerp(25, 11, u ** 0.6) * k + (u > 0.9 ? (u - 0.9) * 40 * k : 0),
      ] as const;
    for (let n = 0; n < 9; n++) {
      const a = -1 + n * 0.25;
      const b = a + 0.27;
      c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const [x, y, R] = at(u);
        const s = clamp(a + u * 0.16, -1, 1);
        c[i ? "lineTo" : "moveTo"](
          x + s * (R + (1 - u) ** 6 * 12 * k),
          y + (1 - u) ** 4 * Math.abs(s) * -4,
        );
      }
      for (let i = 20; i >= 0; i--) {
        const u = i / 20;
        const [x, y, R] = at(u);
        const s = clamp(b + u * 0.16, -1, 1);
        c.lineTo(
          x + s * (R + (1 - u) ** 6 * 12 * k),
          y + (1 - u) ** 4 * Math.abs(s) * -4,
        );
      }
      c.closePath();
      let col: RGB = mix(
        [92, 104, 48],
        [172, 166, 96],
        clamp(0.75 - (a + 0.45) ** 2 * 0.9 + (n % 2 ? -0.28 : 0.1)),
      );
      if (dark) col = mix(col, [16, 18, 28], 0.46);
      c.fillStyle = c.strokeStyle = rgba(col);
      c.lineWidth = 0.6;
      c.fill();
      c.stroke();
    }
    const [x, y, R] = at(1);
    c.fillStyle = dark ? "#6d6a46" : "#c9bd86";
    c.beginPath();
    c.ellipse(x + 2, y, R * 0.98, R * 0.4, 0.15, 0, TAU);
    c.fill();
    c.strokeStyle = "rgba(70,60,24,.5)";
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(x + 2, y, R * 0.6, R * 0.22, 0.15, 0, TAU);
    c.stroke();
  }
  // What has been cut
  const cut = S.canvas(PW, PH);
  const scan = S.canvas(PW / 3, PH / 3, 1);
  const shell = S.canvas(PW, PH);
  const rim = S.canvas(PW, PH);
  const soft = S.canvas(PW / 2, PH / 2, 1);
  const pieces: Piece[] = [];
  let holes = 0;
  let flash = 0;
  // 1 when the pumpkin is new, and then down to 0
  let fresh = 0;
  // Whatever a cut leaves hanging with nothing to hold it drops out too
  const clear = () => {
    const c = scan.c;
    const w = scan.el.width;
    const h = scan.el.height;
    c.globalCompositeOperation = "copy";
    c.drawImage(skin.el, 0, 0, w, h);
    c.globalCompositeOperation = "destination-out";
    c.drawImage(cut.el, 0, 0, w, h);
    const d = c.getImageData(0, 0, w, h).data;
    const seen = new Uint8Array(w * h);
    const todo = [Math.round((OY - RY * 0.72) / 3) * w + Math.round(PW / 6)];
    while (todo.length) {
      const k = todo.pop()!;
      if (k < 0 || k >= w * h || seen[k]! || d[k * 4 + 3]! < 90) continue;
      seen[k] = 1;
      todo.push(k - 1, k + 1, k - w, k + w);
    }
    const g = cut.c;
    g.fillStyle = "#000";
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const k = j * w + i;
        if (
          !seen[k]! &&
          d[k * 4 + 3]! >= 90 &&
          ((i * 3 - PW / 2) / RX) ** 2 + ((j * 3 - OY) / RY) ** 2 < 0.86
        )
          g.fillRect(i * 3 - 1.5, j * 3 - 1.5, 6, 6);
      }
  };
  const remask = () => {
    let c = shell.c;
    c.globalCompositeOperation = "copy";
    c.drawImage(skin.el, 0, 0, PW, PH);
    c.globalCompositeOperation = "destination-out";
    c.drawImage(cut.el, 0, 0, PW, PH);
    c = rim.c;
    c.globalCompositeOperation = "copy";
    c.drawImage(flesh.el, 0, 0, PW, PH);
    c.globalCompositeOperation = "destination-out";
    const k = 0.925;
    c.drawImage(cut.el, (PW / 2) * (1 - k), OY * (1 - k) - 1, PW * k, PH * k);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = shade(
      c.createRadialGradient(PW / 2, OY, RX * 0.1, PW / 2, OY, RX),
      [0, "rgba(255,206,110,.4)"],
      [1, "rgba(150,60,10,.45)"],
    );
    c.fillRect(0, 0, PW, PH);
    c = soft.c;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, soft.w, soft.h);
    c.imageSmoothingQuality = "high";
    c.globalAlpha = 0.075;
    for (let i = 0; i < 40; i++) {
      const e = Math.sqrt(i / 40) * RX * 0.024;
      const b = i * 2.4;
      c.drawImage(cut.el, Math.cos(b) * e, Math.sin(b) * e, soft.w, soft.h);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-in";
    c.fillStyle = dark ? "rgb(255,150,48)" : "rgb(255,172,74)";
    c.fillRect(0, 0, soft.w, soft.h);
  };
  const trace = (c: CanvasRenderingContext2D, pts: readonly Point[]) => {
    c.beginPath();
    pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
  };
  // Finds the loop in the line that was drawn, and lets that piece fall
  const slice = (pts: readonly Point[]) => {
    let len = 0;
    for (let i = 1; i < pts.length; i++)
      len += Math.hypot(
        pts[i]![0] - pts[i - 1]![0],
        pts[i]![1] - pts[i - 1]![1],
      );
    if (len < 14) return;
    let best = 0;
    let loop: readonly Point[] | undefined;
    const near = Math.min(30, len * 0.22);
    for (let i = 0; i < pts.length; i++)
      for (let j = pts.length - 1; j > i + 4; j--) {
        const ends = i < 4 && j > pts.length - 5;
        if (
          Math.hypot(pts[i]![0] - pts[j]![0], pts[i]![1] - pts[j]![1]) >
          (ends ? near : 7)
        )
          continue;
        let A = 0;
        for (let k = i; k < j; k++)
          A += pts[k]![0] * pts[k + 1]![1] - pts[k + 1]![0] * pts[k]![1];
        A = Math.abs(A + pts[j]![0] * pts[i]![1] - pts[i]![0] * pts[j]![1]) / 2;
        if (A > best) {
          best = A;
          loop = pts.slice(i, j + 1);
        }
        break;
      }
    const c = cut.c;
    c.save();
    pit(c);
    c.fillStyle = c.strokeStyle = "#000";
    c.lineJoin = c.lineCap = "round";
    if (loop && best > 60) {
      const xs = loop.map((p) => p[0]);
      const ys = loop.map((p) => p[1]);
      const x0 = Math.min(...xs) - 4;
      const y0 = Math.min(...ys) - 4;
      const w = Math.max(...xs) - x0 + 4;
      const h = Math.max(...ys) - y0 + 4;
      const s = S.canvas(w + 8, h + 10);
      const g = s.c;
      g.translate(-x0, -y0);
      g.save();
      g.translate(3, 5);
      trace(g, loop);
      g.closePath();
      g.fillStyle = dark ? "#8f6230" : "#e9ab58";
      g.fill();
      g.restore();
      g.save();
      trace(g, loop);
      g.closePath();
      g.clip();
      g.drawImage(shell.el, -PW / 2, -OY, PW, PH);
      g.restore();
      g.globalCompositeOperation = "destination-out";
      g.drawImage(cut.el, -PW / 2, -OY, PW, PH);
      const mx = x0 + w / 2;
      const my = y0 + h / 2;
      pieces.push({
        s,
        x: PX + mx,
        y: PY + my,
        vx: (mx / RX) * 60 - 20 + (r() - 0.5) * 40,
        vy: -70,
        a: 0,
        va: (r() - 0.5) * 5 + (mx / RX) * 2,
        l: 0,
        rad: Math.max(w, h) * 0.36,
      });
      trace(c, loop);
      c.closePath();
      c.fill();
      c.lineWidth = 1.5;
      c.stroke();
      flash = 1;
    } else {
      c.lineWidth = phone ? 3 : 4;
      trace(c, pts);
      c.stroke();
      flash = 0.4;
    }
    c.restore();
    holes++;
    clear();
    remask();
  };
  const K = RX / 142;
  const star = (x: number, y: number, R: number, turn = 0): Point[] =>
    Array.from({ length: 11 }, (_, i) => {
      const a = -Math.PI / 2 + turn + (i * Math.PI) / 5;
      const d = i % 2 ? R * 0.42 : R;
      return [(x + Math.cos(a) * d) * K, (y + Math.sin(a) * d) * K];
    });
  const moon = (): Point[] => {
    const p: Point[] = [];
    for (let i = 0; i <= 26; i++) {
      const a = -0.35 + (i / 26) * (TAU - 1.9);
      p.push([
        (-34 - Math.cos(a + 0.35) * -44) * K,
        (4 - Math.sin(a + 0.35) * -44) * K,
      ]);
    }
    const [ax, ay] = p[26]!;
    const [bx, by] = p[0]!;
    for (let i = 1; i <= 16; i++) {
      const u = i / 16;
      const m = Math.sin(u * Math.PI) * 52 * K;
      const nx = ay - by;
      const ny = bx - ax;
      const l = Math.hypot(nx, ny);
      p.push([lerp(ax, bx, u) + (nx / l) * m, lerp(ay, by, u) + (ny / l) * m]);
    }
    return p;
  };
  // With a point every 3 pixels, for the knife to follow
  const dense = (p: readonly Point[]): Point[] => {
    const o: Point[] = [];
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1]!;
      const [bx, by] = p[i]!;
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
      for (let k = 0; k < n; k++)
        o.push([lerp(ax, bx, k / n), lerp(ay, by, k / n)]);
    }
    o.push(p[p.length - 1]!);
    return o;
  };
  const plan = [
    moon(),
    star(50, -30, 23),
    star(76, 22, 13, 0.3),
    star(28, 34, 14, -0.2),
  ].map(dense);
  // Fog, low on the ground
  const FW = 384;
  const FH = 96;
  const fogs = [0, 1].map((n) => {
    const s = S.canvas(FW, FH, 1);
    const im = s.c.createImageData(FW, FH);
    for (let j = 0; j < FH; j++)
      for (let i = 0; i < FW; i++) {
        const u = i / FW;
        const v = (a: number) => fbm(a * 7 + n * 31, j / 26 + n * 7, 4);
        const f = lerp(v(u), v(u + 1), 1 - u);
        const o = (j * FW + i) * 4;
        im.data[o] = im.data[o + 1] = im.data[o + 2] = 255;
        im.data[o + 3] = 255 * smooth(0.36, 0.76, f);
      }
    s.c.putImageData(im, 0, 0);
    return s.el;
  });
  const fogH = phone ? 96 : 150;
  const veil = S.canvas(W / 3, fogH / 3, 1);
  const sign = makeBoard(S, "Happy Halloween!", {
    x: phone ? 14 : clamp(W * 0.055, 22, 80),
    post: phone ? 30 : 46,
    tilt: 3,
    board: [74, 52, 60],
    edge: [118, 86, 84],
    ink: "#ffd9a0",
  });
  // The cut being made, by the visitor's knife or by the plan
  let line: Point[] | undefined;
  let knife = false;
  let walk: { p: Point[]; i: number } | undefined;
  let step = 0;
  let auto = 0.7;
  let touched = false;
  let clock = 0;
  let fl = 1;
  const inn = (x: number, y: number) => (x / RX) ** 2 + (y / RY) ** 2 < 0.8;
  const onStem = (x: number, y: number) =>
    Math.abs(x - PX - RX * 0.06) < RX * 0.24 &&
    y < PY - RY * 0.62 &&
    y > PY - RY * 1.3;
  const over = (x: number, y: number) => inn(x - PX, y - PY);
  const pull = (px: number, py: number): Point => {
    const x = px - PX;
    const y = py - PY;
    const d = Math.sqrt((x / RX) ** 2 + (y / RY) ** 2) / 0.92;
    return d > 1 ? [x / d, y / d] : [x, y];
  };
  remask();
  return {
    close: sign.close,
    hand: (x, y) => over(x, y) || onStem(x, y),
    cursor: (x, y) => (over(x, y) ? "crosshair" : "pointer"),
    step(dt) {
      clock += dt;
      fl =
        0.8 + 0.2 * noise(clock * 7, 3) + 0.12 * (noise(clock * 19, 8) - 0.5);
      flash = Math.max(0, flash - dt * 1.6);
      if (fresh > 0) fresh = Math.max(0, fresh - dt * 1.5);
      // Left alone, it carves itself: a moon, then stars
      if (!touched && !walk && step < plan.length && (auto -= dt) < 0)
        walk = { p: plan[step++]!, i: 0 };
      if (walk) {
        walk.i += dt * (step === 1 ? 88 : 62);
        const n = Math.min(walk.p.length, walk.i | 0);
        line = walk.p.slice(0, Math.max(1, n));
        if (n >= walk.p.length) {
          slice(walk.p);
          line = undefined;
          walk = undefined;
          auto = 1.1;
        }
      }
      for (let i = pieces.length; i--;) {
        const p = pieces[i]!;
        p.l += dt;
        p.vy += 1150 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        const g = H - 5 - p.rad * 0.5;
        if (p.y > g) {
          p.y = g;
          if (p.vy > 60) {
            p.vy *= -0.32;
            p.vx *= 0.6;
            p.va *= 0.5;
          } else {
            p.vy = 0;
            p.vx *= 0.9;
            p.va *= 0.8;
          }
        }
        if (p.l > 9) pieces.splice(i, 1);
      }
    },
    move(x, y) {
      const last = line?.[line.length - 1];
      if (!knife || !last) return;
      const p = pull(x, y);
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 2) line!.push(p);
    },
    down(x, y) {
      // The stem brings a new pumpkin.
      if (onStem(x, y)) {
        cut.c.clearRect(0, 0, PW, PH);
        holes = 0;
        pieces.length = 0;
        line = walk = undefined;
        touched = false;
        step = 0;
        auto = 2.4;
        fresh = 1;
        remask();
        return;
      }
      if (!over(x, y)) return;
      if (walk) {
        slice(walk.p);
        walk = undefined;
      }
      touched = true;
      knife = true;
      line = [pull(x, y)];
    },
    up() {
      if (!knife) return;
      knife = false;
      if (line) slice(line);
      line = undefined;
    },
    pose() {
      for (const p of plan) slice(p);
      pieces.length = 0;
      step = plan.length;
      for (let i = 0; i < 40; i++) this.step(1 / 60, 0);
      flash = 0;
    },
    draw(c, air) {
      const cx = PX;
      const cy = PY + RY * 0.12;
      const k = fl * (1 + flash * 0.5);
      // The candlelight, cast through the holes: shafts that widen, then the
      // shape itself on the page
      if (holes) {
        air.imageSmoothingQuality = "high";
        const N = phone ? 14 : 22;
        const ex = phone ? -W * 0.42 : -Math.min(W * 0.36, 540);
        const ey = phone ? -H * 0.34 : -H * 0.42;
        const big = phone ? 2.6 : 3.4;
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const z = 1 + (big - 1) * u;
          const al =
            (i === N
              ? dark
                ? 0.44
                : 0.52
              : (dark ? 0.045 : 0.05) * (1 - u * 0.55)) * k;
          air.globalAlpha = clamp(al);
          air.drawImage(
            soft.el,
            cx + ex * u + Math.sin(clock * 9) * u - (PW / 2) * z,
            cy + ey * u - OY * z,
            PW * z,
            PH * z,
          );
        }
        air.globalAlpha = 1;
        glow(
          air,
          cx,
          cy - 10,
          RX * 2.6,
          dark ? [255, 132, 40] : [255, 190, 110],
          0.34 * k,
        );
      }
      sign.draw(c);
      // Pumpkin
      const pop = 1 - fresh * fresh * 0.25;
      c.save();
      c.translate(cx, PY + RY);
      c.scale(1 / Math.sqrt(pop), pop);
      c.translate(-cx, -PY - RY);
      c.fillStyle = dark ? "rgba(0,0,0,.6)" : "rgba(70,30,10,.22)";
      c.beginPath();
      c.ellipse(cx + 4, PY + RY * 0.9, RX * 0.98, RY * 0.14, 0, 0, TAU);
      c.fill();
      const ox = cx - PW / 2;
      const oy = PY - OY;
      c.globalAlpha = 1;
      c.drawImage(inside.el, ox, oy, PW, PH);
      // The flame, seen through whatever is open
      const fx = cx + Math.sin(clock * 5) * 1.2;
      const fy = PY + RY * 0.34;
      const fh = RY * 0.36 * (0.86 + fl * 0.2);
      c.globalAlpha = clamp(0.5 - fl * 0.44);
      c.drawImage(dim.el, ox, oy, PW, PH);
      c.globalAlpha = 1;
      c.fillStyle = "#f6ead2";
      c.beginPath();
      c.roundRect(cx - RX * 0.075, fy, RX * 0.15, RY * 0.5, 3);
      c.fill();
      glow(c, fx, fy - fh * 0.4, RY * 0.6, [255, 250, 214], 0.9 * fl);
      c.fillStyle = "#fffbe6";
      c.beginPath();
      c.moveTo(fx, fy - fh);
      c.bezierCurveTo(fx + fh * 0.3, fy - fh * 0.4, fx + fh * 0.2, fy, fx, fy);
      c.bezierCurveTo(
        fx - fh * 0.2,
        fy,
        fx - fh * 0.3,
        fy - fh * 0.4,
        fx,
        fy - fh,
      );
      c.fill();
      c.drawImage(rim.el, ox, oy, PW, PH);
      c.drawImage(shell.el, ox, oy, PW, PH);
      c.drawImage(
        stem.el,
        cx + RX * 0.02 - RX * 0.9 * 0.42,
        PY - RY * 0.7 - RY * 0.95 * 0.86,
        stem.w,
        stem.h,
      );
      // The cut being made
      if (line && line.length > 1) {
        c.save();
        c.translate(cx, PY);
        c.lineCap = c.lineJoin = "round";
        trace(c, line);
        c.strokeStyle = "rgba(90,30,4,.75)";
        c.lineWidth = 4.4;
        c.stroke();
        trace(c, line);
        c.strokeStyle = "#ffdf8a";
        c.lineWidth = 2;
        c.stroke();
        c.restore();
      }
      c.restore();
      if (line && line.length) {
        const [x, y] = line[line.length - 1]!;
        const lx = cx + x;
        const ly = PY + y;
        const w = phone ? 0.75 : 1;
        c.save();
        c.translate(lx, ly);
        c.rotate(0.62 + Math.sin(clock * 34) * 0.05);
        c.scale(w, w);
        c.shadowColor = "rgba(0,0,0,.35)";
        c.shadowBlur = 6 * S.dpr;
        c.shadowOffsetY = 4 * S.dpr;
        c.fillStyle = shade(
          c.createLinearGradient(-3, 0, 4, 0),
          [0, "#f4f6f8"],
          [0.5, "#aeb6bf"],
          [1, "#7b848e"],
        );
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(3.4, -8);
        c.lineTo(3.4, -46);
        c.lineTo(-3, -46);
        for (let i = 0; i < 9; i++) c.lineTo(i % 2 ? -3 : -1.4, -42 + i * 4);
        c.closePath();
        c.fill();
        c.fillStyle = shade(
          c.createLinearGradient(-6, 0, 6, 0),
          [0, "#5b2f1c"],
          [0.35, "#a4633c"],
          [1, "#3f1f12"],
        );
        c.beginPath();
        c.roundRect(-5.5, -94, 11, 49, 5);
        c.fill();
        c.shadowColor = "transparent";
        c.fillStyle = "#d9b98a";
        for (const q of [-84, -70, -56]) {
          c.beginPath();
          c.arc(0, q, 1.5, 0, TAU);
          c.fill();
        }
        c.restore();
      }
      for (const p of pieces) {
        c.save();
        c.globalAlpha = clamp((9 - p.l) * 1.2);
        c.translate(p.x, p.y);
        c.rotate(p.a);
        c.shadowColor = "rgba(40,14,0,.4)";
        c.shadowBlur = 5 * S.dpr;
        c.shadowOffsetY = 3 * S.dpr;
        c.drawImage(p.s.el, -p.s.w / 2, -p.s.h / 2, p.s.w, p.s.h);
        c.restore();
      }
      // Fog in front, lit from within near the pumpkin
      const v = veil.c;
      const vw = veil.w;
      const vh = veil.h;
      v.globalCompositeOperation = "source-over";
      v.clearRect(0, 0, vw, vh);
      fogs.forEach((f, n) => {
        const w = Math.round(FW * (n ? 1.08 : 0.76));
        const o =
          Math.round((((clock * (n ? 15 : -10)) % (w * 3)) + w * 3) % (w * 3)) /
          3;
        v.globalAlpha = n ? 0.95 : 0.75;
        for (let x = -o; x < vw; x += w)
          v.drawImage(
            f,
            x,
            (n ? 4 : -4) + Math.sin(clock * 0.3 + n) * 2,
            w,
            vh * 1.2,
          );
      });
      v.globalAlpha = 1;
      v.globalCompositeOperation = "destination-in";
      v.fillStyle = shade(
        v.createLinearGradient(0, 0, 0, vh),
        [0, "rgba(0,0,0,0)"],
        [0.5, "rgba(0,0,0,.3)"],
        [1, `rgba(0,0,0,${dark ? 0.72 : 0.8})`],
      );
      v.fillRect(0, 0, vw, vh);
      v.globalCompositeOperation = "source-in";
      v.fillStyle = dark ? "rgb(104,108,140)" : "rgb(196,190,214)";
      v.fillRect(0, 0, vw, vh);
      v.globalCompositeOperation = "source-atop";
      const X = cx / 3;
      const Y = vh - RY / 3;
      const R = (RX * (phone ? 2.2 : 3)) / 3;
      const q = v.createRadialGradient(X, Y, 2, X, Y, R);
      const h = holes ? k : 0.12;
      q.addColorStop(0, `rgba(255,150,50,${clamp(0.95 * h)})`);
      q.addColorStop(0.4, `rgba(255,132,44,${clamp(0.5 * h)})`);
      q.addColorStop(1, "rgba(255,120,40,0)");
      v.fillStyle = q;
      v.fillRect(0, 0, vw, vh);
      air.imageSmoothingQuality = c.imageSmoothingQuality = "high";
      air.globalAlpha = dark ? 0.62 : 0.85;
      air.drawImage(veil.el, 0, H - fogH, W, fogH);
      air.globalAlpha = 1;
      // Only round the pumpkin does the fog pass in front of things, so that
      // text stays clear
      v.globalCompositeOperation = "destination-in";
      v.fillStyle = shade(
        v.createRadialGradient(X, vh, RX * 0.2, X, vh, RX * 0.56),
        [0, "rgba(0,0,0,1)"],
        [1, "rgba(0,0,0,0)"],
      );
      v.fillRect(0, 0, vw, vh);
      c.globalAlpha = 0.7;
      c.drawImage(veil.el, 0, H - fogH, W, fogH);
      c.globalAlpha = 1;
    },
  };
}
