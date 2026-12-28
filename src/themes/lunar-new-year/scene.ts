// Lunar New Year. Silk lanterns hang from the top of the window. Each has plum
// blossoms cut into its inner shade: touch one and the shade starts to turn,
// and its light throws the blossoms across the page.
import { makeBoard } from "../shared/board";
import {
  TAU,
  clamp,
  smooth,
  mix,
  seeded,
  makeGlow,
  shade,
  rgba,
  type RGB,
  type Stage,
  type Surface,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

export function lanterns(S: Stage): Scene {
  const { W, H, dark } = S;
  const glow = makeGlow(S);
  const r = seeded(88);
  // One lantern: ribs, silk between them, and gold caps. Drawn unlit and lit.
  const R = 40;
  const HH = 33;
  const paintLantern = (lit: boolean) => {
    const s = S.canvas(120, 110);
    const c = s.c;
    c.translate(60, 52);
    const ribs = 13;
    const X = (i: number) => Math.sin((((i / ribs) * 2 - 1) * Math.PI) / 2) * R;
    for (let i = 0; i < ribs; i++) {
      const a = X(i);
      const b = X(i + 1);
      const m = ((i + 0.5) / ribs) * 2 - 1;
      const g = c.createLinearGradient(0, -HH, 0, HH);
      const side = Math.cos(m * 1.45);
      const deep: RGB = lit ? [168, 14, 22] : [122, 10, 20];
      const mid: RGB = lit ? [236, 48, 34] : [188, 22, 30];
      const hot: RGB = lit ? [255, 150, 74] : [214, 44, 44];
      g.addColorStop(0, rgba(mix(deep, [50, 0, 8], 0.35 * (1 - side))));
      g.addColorStop(0.24, rgba(mix(deep, mid, side)));
      g.addColorStop(lit ? 0.6 : 0.42, rgba(mix(mid, hot, side ** 2)));
      g.addColorStop(0.82, rgba(mix(deep, mid, side * 0.8)));
      g.addColorStop(1, rgba(mix(deep, [50, 0, 8], 0.4)));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(a * 0.42, -HH);
      c.bezierCurveTo(a * 1.1, -HH * 0.72, a * 1.1, HH * 0.72, a * 0.42, HH);
      c.lineTo(b * 0.42, HH);
      c.bezierCurveTo(b * 1.1, HH * 0.72, b * 1.1, -HH * 0.72, b * 0.42, -HH);
      c.closePath();
      c.fill();
    }
    // The silk sags a little between the ribs, so each rib has a light and a dark side.
    for (let i = 0; i <= ribs; i++) {
      const a = X(i);
      for (const [d, col, w] of [
        [0.5, "rgba(60,0,6,.42)", 1.1],
        [-0.4, "rgba(255,190,150,.2)", 0.8],
      ] as const) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(a * 0.42 + d, -HH);
        c.bezierCurveTo(
          a * 1.1 + d,
          -HH * 0.72,
          a * 1.1 + d,
          HH * 0.72,
          a * 0.42 + d,
          HH,
        );
        c.stroke();
      }
    }
    const q = seeded(4);
    c.save();
    c.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 260; i++) {
      const y = -HH + q() * HH * 2;
      c.strokeStyle = q() < 0.5 ? "rgba(255,220,190,.035)" : "rgba(40,0,4,.05)";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(-R - 2, y);
      c.lineTo(R + 2, y + (q() - 0.5) * 1.5);
      c.stroke();
    }
    c.restore();
    const sheen = shade(
      c.createRadialGradient(
        -R * 0.42,
        -HH * 0.46,
        1,
        -R * 0.42,
        -HH * 0.46,
        R * 0.5,
      ),
      [0, "rgba(255,236,220,.34)"],
      [1, "rgba(255,236,220,0)"],
    );
    c.save();
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = sheen;
    c.fillRect(-60, -52, 120, 110);
    c.restore();
    for (const y of [-HH, HH]) {
      const w = R * 0.52;
      const h = 6.5;
      const t = y < 0 ? y - h + 1 : y - 1;
      c.fillStyle = shade(
        c.createLinearGradient(-w, 0, w, 0),
        [0, "#7c5413"],
        [0.3, "#f6d27a"],
        [0.45, "#fff0bd"],
        [0.62, "#d9a33a"],
        [1, "#6b4610"],
      );
      c.beginPath();
      c.roundRect(-w, t, w * 2, h, 1.6);
      c.fill();
      c.strokeStyle = "rgba(80,48,6,.5)";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-w, t + h / 2);
      c.lineTo(w, t + h / 2);
      c.stroke();
    }
    return s;
  };
  const cold = paintLantern(false);
  const lit = paintLantern(true);
  // The light it throws: plum blossoms, twigs and buds, soft at the edges as shadows are.
  const petal = (c: CanvasRenderingContext2D, d: number) => {
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      c.moveTo(Math.cos(a) * d * 0.5 + d * 0.42, Math.sin(a) * d * 0.5);
      c.arc(Math.cos(a) * d * 0.5, Math.sin(a) * d * 0.5, d * 0.42, 0, TAU);
    }
    c.fill();
  };
  const flower = (d: number, soft: number) => {
    const s = S.canvas(d * 3, d * 3, 1);
    const c = s.c;
    c.translate(d * 1.5, d * 1.5);
    for (let i = 5; i--;) {
      c.save();
      c.scale(1 + (i * soft) / 5, 1 + (i * soft) / 5);
      c.fillStyle = "rgba(255,255,255,.26)";
      petal(c, d);
      c.restore();
    }
    c.globalCompositeOperation = "destination-out";
    c.lineCap = "round";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      c.strokeStyle = "rgba(0,0,0,.6)";
      c.lineWidth = d * 0.045;
      c.beginPath();
      c.moveTo(Math.cos(a) * d * 0.13, Math.sin(a) * d * 0.13);
      c.lineTo(Math.cos(a) * d * 0.4, Math.sin(a) * d * 0.4);
      c.stroke();
      c.beginPath();
      c.arc(Math.cos(a) * d * 0.44, Math.sin(a) * d * 0.44, d * 0.05, 0, TAU);
      c.fillStyle = "rgba(0,0,0,.7)";
      c.fill();
    }
    return s;
  };
  const tint = (s: Surface, col: RGB) => {
    const o = S.canvas(s.w, s.h, 1);
    const c = o.c;
    c.drawImage(s.el, 0, 0, s.w, s.h);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = rgba(col);
    c.fillRect(0, 0, s.w, s.h);
    return o;
  };
  const warm: RGB[] = dark
    ? [
        [255, 112, 40],
        [255, 62, 58],
        [255, 146, 44],
      ]
    : [
        [255, 176, 92],
        [250, 142, 116],
        [255, 204, 120],
      ];
  const shapes = [flower(40, 0.16), flower(40, 0.3), flower(40, 0.5)].flatMap(
    (f) => warm.map((w) => tint(f, w)),
  );
  // Where they hang. On a phone, two small ones at the very edges.
  const spec = S.phone
    ? [
        { x: 0.035, cord: 78, k: 0.62 },
        { x: 0.965, cord: 108, k: 0.7 },
      ]
    : W < 1000
      ? [
          { x: 0.045, cord: 70, k: 0.75 },
          { x: 0.955, cord: 104, k: 0.85 },
        ]
      : [
          { x: 0.052, cord: 118, k: 1.12 },
          { x: 0.128, cord: 44, k: 0.8 },
          { x: 0.868, cord: 62, k: 0.86 },
          { x: 0.948, cord: 150, k: 1.22 },
        ];
  // Angles and their speeds: `a` of the lantern, `ta` of its tassel. `turn` is
  // how far its shade has turned, and `heat` how brightly it is lit.
  const lamps = spec.map((s, i) => ({
    px: s.x * W,
    cord: s.cord,
    k: s.k,
    a: i % 2 ? 0.05 : -0.05,
    va: 0,
    ta: 0,
    vt: 0,
    turn: i * 1.3,
    spin: 0,
    heat: 0,
    on: i === spec.length - 1 ? 1 : 0,
    ph: i * 2.1,
    // The pattern on its inner shade: longitude, latitude and which blossom.
    marks: Array.from({ length: 34 }, (_, j) => ({
      lon: ((j * 0.618) % 1) * TAU + r() * 0.3,
      lat: r() * 1.5 - 0.42,
      d: 0.55 + r() * 0.75,
      f: (r() * 3) | 0,
      rot: r() * TAU,
    })),
  }));
  type Lamp = (typeof lamps)[number];
  const pos = (l: Lamp, d = l.cord + HH * l.k + 5) =>
    [l.px - Math.sin(l.a) * d, Math.cos(l.a) * d] as const;
  const sparks: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    T: number;
    s: number;
  }[] = [];
  let auto = 7;
  const light = (l: Lamp) => {
    l.on = l.on ? 0 : 1;
    l.va += (r() < 0.5 ? -1 : 1) * 0.9;
    if (l.on) l.spin = Math.max(l.spin, 1.6);
    const [x, y] = pos(l, l.cord + HH * 2 * l.k + 8);
    for (let i = 0; i < 18; i++)
      sparks.push({
        x,
        y,
        vx: (r() - 0.5) * 60,
        vy: r() * 40,
        life: 0,
        T: 0.9 + r() * 0.9,
        s: 0.7 + r(),
      });
  };
  const sign = makeBoard(S, "Happy Lunar New Year!", {
    x: S.phone ? W : W * 0.945 - 205,
    post: S.phone ? 26 : 34,
    tilt: -1.5,
    board: [140, 22, 28],
    edge: [214, 164, 62],
    ink: "#ffe9a8",
  });

  return {
    close: sign.close,
    step(dt, t) {
      auto -= dt;
      if (auto < 0) {
        auto = 16;
        const off = lamps.filter((l) => !l.on);
        const l = off[(r() * off.length) | 0];
        if (l) {
          for (const o of lamps)
            if (o !== l && o.on && lamps.length > 1) {
              o.on = 0;
              break;
            }
          light(l);
        }
      }
      for (const l of lamps) {
        const len = (l.cord + 50) / 420;
        const wind =
          Math.sin(t * 0.55 + l.ph) * 0.05 +
          Math.sin(t * 1.35 + l.ph * 2) * 0.02;
        const acc = -(4.6 / len) * Math.sin(l.a) - l.va * 0.75 + wind;
        l.va += acc * dt;
        l.a += l.va * dt;
        if (Math.abs(l.a) > 0.75) l.va *= 0.9;
        l.vt += (-26 * Math.sin(l.ta) - acc * 1.15 - l.vt * 1.7) * dt;
        l.ta = clamp(l.ta + l.vt * dt, -1.1, 1.1);
        l.heat += ((l.on ? 1 : 0) - l.heat) * dt * (l.on ? 1.5 : 1.1);
        l.spin += ((l.on ? 0.17 : 0) - l.spin) * dt * 0.7;
        l.turn += l.spin * dt;
      }
      for (let i = sparks.length; i--;) {
        const p = sparks[i]!;
        p.life += dt;
        p.vy += 60 * dt;
        p.vx *= 0.97;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life > p.T) sparks.splice(i, 1);
      }
    },
    move(x, y, px, py) {
      for (const l of lamps) {
        const [lx, ly] = pos(l);
        const d = Math.hypot((x - lx) / 1.1, y - ly);
        const reach = 58 * l.k;
        if (d < reach)
          l.va -= clamp((x - px) * 0.05, -0.75, 0.75) * (1 - d / reach) * 1.1;
      }
    },
    down(x, y) {
      let hit;
      for (const l of lamps) {
        const [lx, ly] = pos(l);
        if (Math.hypot(x - lx, y - ly) < 62 * l.k) hit = l;
      }
      if (hit) light(hit);
      else
        for (const l of lamps) {
          const [lx] = pos(l);
          l.va += (lx < x ? 1 : -1) * 0.5 * Math.exp(-Math.abs(lx - x) / 500);
        }
    },
    pose() {
      const l = lamps[lamps.length - 1]!;
      l.on = l.heat = 1;
      const m = lamps[0]!;
      m.on = 1;
      m.heat = 0.9;
      for (let i = 0; i < 40; i++) this.step(1 / 60, i / 60);
    },
    draw(c, a, t) {
      // The thrown light: each blossom goes from the flame, through the shade, to the page.
      for (const l of lamps) {
        if (l.heat < 0.02) continue;
        const [x, y] = pos(l);
        const fl =
          0.93 +
          0.05 * Math.sin(t * 7.3 + l.ph) +
          0.03 * Math.sin(t * 12.7 + l.ph);
        const throwR = (S.phone ? 250 : 430) * (0.75 + 0.3 * l.k);
        glow(
          a,
          x,
          y,
          throwR * 0.95,
          dark ? [255, 128, 58] : [255, 186, 110],
          l.heat * fl * (dark ? 0.34 : 0.32),
        );
        for (const m of l.marks) {
          const lon = m.lon + l.turn;
          const z = Math.cos(lon);
          if (z < 0.1) continue; // only the half that faces the page
          const sx = Math.sin(lon) / (z + 0.26);
          const sy = Math.tan(m.lat * 0.9) / (z * 0.7 + 0.35);
          const px = x + sx * throwR * 0.3 - Math.sin(l.a) * 60;
          const py = y + sy * throwR * 0.34 + 8;
          const far = Math.hypot(px - x, py - y) / throwR;
          const al =
            l.heat *
            fl *
            smooth(0.1, 0.4, z) *
            clamp(1.25 - far * 1.05) *
            (dark ? 0.66 : 0.62);
          if (al < 0.01 || far < 0.09) continue;
          const blur = far < 0.42 ? 0 : far < 0.8 ? 1 : 2;
          const size = 26 * m.d * (0.55 + far * 1.5) * (S.phone ? 0.7 : 1);
          const sp = shapes[blur * 3 + m.f]!;
          a.save();
          a.globalAlpha = al;
          a.translate(px, py);
          a.rotate(Math.atan2(py - y, px - x));
          a.scale(1 + far * 0.45, 1);
          a.rotate(m.rot + l.turn * 0.4);
          a.drawImage(sp.el, -size * 1.5, -size * 1.5, size * 3, size * 3);
          a.restore();
        }
      }
      for (const l of lamps) {
        c.save();
        c.translate(l.px, 0);
        c.rotate(l.a);
        const k = l.k;
        c.strokeStyle = dark ? "#b98a34" : "#8f6a24";
        c.lineWidth = 1.5 * k;
        c.beginPath();
        // From above the window, which a phone makes taller as it scrolls.
        c.moveTo(0, -160);
        c.lineTo(0, l.cord);
        c.stroke();
        c.strokeStyle = "rgba(255,236,170,.6)";
        c.lineWidth = 0.5;
        c.setLineDash([1.6, 2.4]);
        c.beginPath();
        c.moveTo(0.3, 0);
        c.lineTo(0.3, l.cord);
        c.stroke();
        c.setLineDash([]);
        c.translate(0, l.cord + HH * k + 5);
        c.scale(k, k);
        if (dark && l.heat > 0.02)
          glow(c, 0, 2, 78, [255, 92, 44], l.heat * 0.6);
        c.shadowColor = dark ? "transparent" : "rgba(90,10,10,.25)";
        c.shadowBlur = 10 * S.dpr;
        c.shadowOffsetY = 5 * S.dpr;
        c.drawImage(cold.el, -60, -52, 120, 110);
        c.shadowColor = "transparent";
        if (l.heat > 0.01) {
          const fl =
            0.92 +
            0.06 * Math.sin(t * 7.3 + l.ph) +
            0.03 * Math.sin(t * 12.7 + l.ph);
          c.globalAlpha = l.heat * fl;
          c.drawImage(lit.el, -60, -52, 120, 110);
          c.globalAlpha = 1;
          // The same blossoms show through the silk, turning.
          c.save();
          c.beginPath();
          c.ellipse(0, 0, R * 0.96, HH * 0.98, 0, 0, TAU);
          c.clip();
          for (let j = 0; j < 12; j++) {
            const m = l.marks[j]!;
            const lon = (j / 12) * TAU + l.turn;
            const z = Math.cos(lon);
            if (z < 0.05) continue;
            const x = Math.sin(lon) * R * 0.86;
            const y = [-0.36, 0.3, -0.02][j % 3]! * HH;
            c.save();
            c.globalAlpha = l.heat * 0.85 * smooth(0.05, 0.5, z);
            c.translate(x, y);
            c.scale(Math.max(0.15, z), 1);
            c.rotate(m.rot);
            const d = 11.5 + m.d * 3;
            c.drawImage(shapes[2]!.el, -d * 1.5, -d * 1.5, d * 3, d * 3);
            c.restore();
          }
          c.restore();
          glow(c, 0, 4, 26, [255, 226, 150], l.heat * 0.4 * fl);
        }
        // Tassel: a knot, a bead and silk threads that lag behind.
        c.translate(0, HH + 5);
        c.rotate(-l.a * 0.6 + l.ta * 0.7);
        c.strokeStyle = "#c9972f";
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, 7);
        c.stroke();
        c.fillStyle = shade(
          c.createRadialGradient(-1, 8.6, 0.4, 0, 9.6, 4),
          [0, "#d6ffe9"],
          [0.4, "#3fb98a"],
          [1, "#0f6b4c"],
        );
        c.beginPath();
        c.arc(0, 9.8, 3.5, 0, TAU);
        c.fill();
        c.fillStyle = "#e6b84e";
        c.beginPath();
        c.roundRect(-2.8, 13.2, 5.6, 3.4, 1);
        c.fill();
        for (let i = 0; i < 13; i++) {
          const u = i / 12 - 0.5;
          const len = 24 - Math.abs(u) * 5;
          const sway = l.ta * 9 + Math.sin(t * 2.2 + l.ph + i * 0.5) * 0.8;
          c.strokeStyle = rgba(
            mix([128, 10, 18], [240, 66, 54], 0.5 + 0.5 * Math.sin(i * 1.9)),
          );
          c.lineWidth = 0.95;
          c.beginPath();
          c.moveTo(u * 4.6, 16.4);
          c.quadraticCurveTo(
            u * 7.5 + sway * 0.15,
            28,
            u * 9 + sway,
            16.4 + len,
          );
          c.stroke();
        }
        c.restore();
      }
      for (const p of sparks) {
        const u = 1 - p.life / p.T;
        c.fillStyle = `rgba(${dark ? "255,214,120" : "206,146,30"},${u})`;
        c.beginPath();
        c.arc(p.x, p.y, p.s * (0.5 + u * 0.6), 0, TAU);
        c.fill();
      }
      sign.draw(c);
    },
  };
}
