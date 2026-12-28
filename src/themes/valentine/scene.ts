// Valentine's Day. A love letter lies in the corner, addressed and stamped.
// Click it: it turns over, the wax seal breaks, the letter slides out, and
// paper hearts flutter up out of it, folding and unfolding as they fly.
import { closeMark, font } from "../shared/board";
import {
  TAU,
  clamp,
  lerp,
  smooth,
  mix,
  seeded,
  shade,
  rgba,
  type RGB,
  type Stage,
  type Surface,
} from "../shared/draw";
import type { Scene } from "../shared/scene";

/** The handwriting on the envelope and in the letter. */
const script = (size: number) => `600 ${size}px "Festival Script", cursive`;

export function letter(S: Stage): Scene {
  const { W, H, dark } = S;
  const r = seeded(214);
  const w = S.phone ? 216 : 268;
  const h = Math.round(w * 0.64);
  const cx = W - w / 2 - (S.phone ? 14 : clamp(W * 0.035, 22, 60));
  const cy = H - h / 2 - (S.phone ? 16 : 26);
  const tilt = -0.075;
  // Paper: fibers and flecks, so it isn't a flat color.
  const paper = (
    c: CanvasRenderingContext2D,
    ww: number,
    hh: number,
    base: RGB,
    seed: number,
  ) => {
    const q = seeded(seed);
    c.fillStyle = rgba(base);
    c.fillRect(0, 0, ww, hh);
    for (let i = 0; i < ww * hh * 0.035; i++) {
      const x = q() * ww;
      const y = q() * hh;
      const a = q() * TAU;
      const l = 2 + q() * 7;
      c.strokeStyle =
        q() < 0.5
          ? `rgba(120,60,50,${0.02 + q() * 0.045})`
          : `rgba(255,255,255,${0.05 + q() * 0.16})`;
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
        x + Math.cos(a + 0.6) * l * 1.6,
        y + Math.sin(a + 0.6) * l * 1.6,
      );
      c.stroke();
    }
  };
  const heartPath = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    s: number,
  ) => {
    c.beginPath();
    c.moveTo(x, y + s * 0.92);
    c.bezierCurveTo(
      x - s * 0.35,
      y + s * 0.6,
      x - s * 1.02,
      y + s * 0.22,
      x - s * 1.02,
      y - s * 0.3,
    );
    c.bezierCurveTo(
      x - s * 1.02,
      y - s * 0.98,
      x - s * 0.22,
      y - s * 1.02,
      x,
      y - s * 0.42,
    );
    c.bezierCurveTo(
      x + s * 0.22,
      y - s * 1.02,
      x + s * 1.02,
      y - s * 0.98,
      x + s * 1.02,
      y - s * 0.3,
    );
    c.bezierCurveTo(
      x + s * 1.02,
      y + s * 0.22,
      x + s * 0.35,
      y + s * 0.6,
      x,
      y + s * 0.92,
    );
    c.closePath();
  };
  const CREAM: RGB = [250, 236, 228];
  const BLUSH: RGB = [240, 206, 204];
  const round = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.roundRect(0, 0, w, h, 5);
  };
  // The front: address, stamp and postmark.
  const front = S.canvas(w, h);
  {
    const c = front.c;
    round(c);
    c.clip();
    paper(c, w, h, CREAM, 3);
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, w, h),
      [0, "rgba(255,255,255,.35)"],
      [1, "rgba(150,70,70,.14)"],
    );
    c.fillRect(0, 0, w, h);
    // Airmail edge, in reds
    c.save();
    c.beginPath();
    c.rect(0, 0, w, h);
    c.rect(7, 7, w - 14, h - 14);
    c.clip("evenodd");
    for (let i = -h; i < w + h; i += 26) {
      for (const [d, col] of [
        [0, "#c9304c"],
        [13, "#e9909c"],
      ] as const) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(i + d, 0);
        c.lineTo(i + d + 8, 0);
        c.lineTo(i + d + 8 - h * 0.5, h);
        c.lineTo(i + d - h * 0.5, h);
        c.fill();
      }
    }
    c.restore();
    c.strokeStyle = "rgba(120,40,40,.12)";
    c.lineWidth = 1;
    c.strokeRect(7.5, 7.5, w - 15, h - 15);
    // Stamp
    const sw = w * 0.165;
    const sh = sw * 1.2;
    const sx = w - sw - 19;
    const sy = 17;
    c.save();
    c.translate(sx + sw / 2, sy + sh / 2);
    c.rotate(0.035);
    c.translate(-sw / 2, -sh / 2);
    c.shadowColor = "rgba(90,30,30,.3)";
    c.shadowBlur = 3 * S.dpr;
    c.shadowOffsetY = 1 * S.dpr;
    c.fillStyle = "#fffaf4";
    c.beginPath();
    const nx = 9;
    const ny = 11;
    const px = sw / nx;
    const py = sh / ny;
    c.moveTo(0, 0);
    for (let i = 0; i < nx; i++) {
      c.lineTo((i + 0.22) * px, 0);
      c.arc((i + 0.5) * px, 0, px * 0.28, Math.PI, 0, true);
    }
    c.lineTo(sw, 0);
    for (let i = 0; i < ny; i++) {
      c.lineTo(sw, (i + 0.22) * py);
      c.arc(sw, (i + 0.5) * py, py * 0.28, -Math.PI / 2, Math.PI / 2, true);
    }
    c.lineTo(sw, sh);
    for (let i = nx; i--;) {
      c.lineTo((i + 0.78) * px, sh);
      c.arc((i + 0.5) * px, sh, px * 0.28, 0, Math.PI, true);
    }
    c.lineTo(0, sh);
    for (let i = ny; i--;) {
      c.lineTo(0, (i + 0.78) * py);
      c.arc(0, (i + 0.5) * py, py * 0.28, Math.PI / 2, -Math.PI / 2, true);
    }
    c.closePath();
    c.fill();
    c.shadowColor = "transparent";
    c.fillStyle = shade(
      c.createLinearGradient(0, 4, 0, sh - 4),
      [0, "#d63a58"],
      [1, "#8f1534"],
    );
    c.fillRect(4.5, 4.5, sw - 9, sh - 9);
    // The heart on it is a little engraving: lines that follow its shape.
    c.save();
    heartPath(c, sw / 2, sh / 2 - 1, sw * 0.27);
    c.fillStyle = "#ffe3dc";
    c.fill();
    c.clip();
    c.strokeStyle = "rgba(176,30,66,.6)";
    c.lineWidth = 0.8;
    for (let i = 1; i < 6; i++) {
      heartPath(
        c,
        sw / 2 + i * 0.5,
        sh / 2 - 1 + i * 0.4,
        sw * 0.27 * (1 - i * 0.17),
      );
      c.stroke();
    }
    c.restore();
    c.restore();
    // Postmark
    c.save();
    c.translate(sx - 13, sy + sh * 0.6);
    c.rotate(-0.2);
    c.strokeStyle = "rgba(74,40,64,.55)";
    c.fillStyle = "rgba(74,40,64,.62)";
    c.lineWidth = 1.2;
    const pr = w * 0.082;
    for (const k of [1, 0.72]) {
      c.beginPath();
      c.arc(0, 0, pr * k, 0, TAU);
      c.stroke();
    }
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      for (let x = pr + 1; x < pr + 46; x += 2)
        c.lineTo(x, i * pr * 0.36 + Math.sin(x * 0.28) * 1.7);
      c.stroke();
    }
    c.font = font(600, w * 0.036);
    c.textAlign = "center";
    c.fillText("FEB", 0, -0.5);
    c.fillText("14", 0, w * 0.034);
    c.restore();
    // Address, in ink that pools a little
    c.fillStyle = "#6d1230";
    c.textAlign = "left";
    c.font = script(w * 0.128);
    c.fillText("Happy", w * 0.105, h * 0.56);
    c.font = script(w * 0.122);
    c.fillText("Valentine's Day!", w * 0.105, h * 0.8);
    c.strokeStyle = "rgba(109,18,48,.55)";
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(w * 0.11, h * 0.865);
    c.bezierCurveTo(w * 0.35, h * 0.9, w * 0.55, h * 0.83, w * 0.8, h * 0.868);
    c.stroke();
  }
  // The back: a lined inside, a pocket of three folds, a flap and a seal.
  const inner = S.canvas(w, h);
  {
    const c = inner.c;
    round(c);
    c.clip();
    c.fillStyle = "#b22545";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 15; i++) {
        heartPath(c, ((i + (j % 2) / 2) * w) / 14, (j * h) / 8 + 4, 3.6);
        c.fillStyle = (i + j) % 3 ? "#d3476a" : "#f0a9b4";
        c.fill();
      }
    c.fillStyle = shade(
      c.createLinearGradient(0, 0, 0, h),
      [0, "rgba(60,0,20,.5)"],
      [0.5, "rgba(60,0,20,.1)"],
    );
    c.fillRect(0, 0, w, h);
  }
  const pocket = S.canvas(w, h);
  {
    const c = pocket.c;
    const leaf = (
      pts: {
        (d: CanvasRenderingContext2D): void;
        (d: CanvasRenderingContext2D): void;
        (d: CanvasRenderingContext2D): void;
        (arg0: CanvasRenderingContext2D): void;
      },
      shade: number,
      seed: number,
    ) => {
      const s = S.canvas(w, h);
      const d = s.c;
      paper(d, w, h, mix(CREAM, BLUSH, 0.55 + shade), seed);
      d.globalCompositeOperation = "destination-in";
      d.beginPath();
      pts(d);
      d.fill();
      c.shadowColor = "rgba(100,30,40,.38)";
      c.shadowBlur = 5 * S.dpr;
      c.shadowOffsetY = -1 * S.dpr;
      c.drawImage(s.el, 0, 0, w, h);
      c.shadowColor = "transparent";
    };
    c.save();
    round(c);
    c.clip();
    leaf(
      (d: CanvasRenderingContext2D) => {
        d.moveTo(0, 0);
        d.lineTo(w * 0.46, h * 0.5);
        d.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.46, h * 0.6);
        d.lineTo(0, h);
      },
      0.12,
      21,
    );
    leaf(
      (d: CanvasRenderingContext2D) => {
        d.moveTo(w, 0);
        d.lineTo(w * 0.54, h * 0.5);
        d.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.54, h * 0.6);
        d.lineTo(w, h);
      },
      0.2,
      22,
    );
    leaf(
      (d: CanvasRenderingContext2D) => {
        d.moveTo(0, h);
        d.lineTo(w * 0.45, h * 0.5);
        d.quadraticCurveTo(w * 0.5, h * 0.45, w * 0.55, h * 0.5);
        d.lineTo(w, h);
      },
      0,
      23,
    );
    c.restore();
  }
  const fh = h * 0.63;
  const flapArt = (inside: boolean) => {
    const s = S.canvas(w, fh + 4);
    const c = s.c;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w, 0);
    c.lineTo(w * 0.55, fh * 0.93);
    c.quadraticCurveTo(w * 0.5, fh * 1.04, w * 0.45, fh * 0.93);
    c.closePath();
    c.save();
    c.clip();
    if (inside) {
      c.fillStyle = "#b22545";
      c.fillRect(0, 0, w, fh + 4);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 15; i++) {
          heartPath(c, ((i + (j % 2) / 2) * w) / 14, (j * fh) / 7 + 5, 3.6);
          c.fillStyle = (i + j) % 3 ? "#d3476a" : "#f0a9b4";
          c.fill();
        }
    } else paper(c, w, fh + 4, mix(CREAM, BLUSH, 0.42), 31);
    c.restore();
    c.strokeStyle = inside ? "#efd6cd" : "rgba(255,255,255,.75)";
    c.lineWidth = inside ? 9 : 1.4;
    c.save();
    c.clip();
    c.stroke();
    c.restore();
    return s;
  };
  const flapOut = flapArt(false);
  const flapIn = flapArt(true);
  // Sealing wax, poured and pressed. It breaks along a crooked line.
  const SR = w * 0.088;
  const seal = S.canvas(SR * 3, SR * 3);
  {
    const c = seal.c;
    c.translate(SR * 1.5, SR * 1.5);
    const q = seeded(8);
    const pts = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      const d = SR * (1.02 + 0.16 * q() + 0.05 * Math.sin(a * 3));
      return [Math.cos(a) * d, Math.sin(a) * d] as const;
    });
    const blob = (k: number) => {
      c.beginPath();
      pts.forEach((p, i) => {
        const n = pts[(i + 1) % 14]!;
        const m = [((p[0] + n[0]) / 2) * k, ((p[1] + n[1]) / 2) * k];
        (i
          ? c.quadraticCurveTo(p[0] * k, p[1] * k, m[0]!, m[1]!)
          : c.moveTo(
              ((pts[13]![0] + p[0]) / 2) * k,
              ((pts[13]![1] + p[1]) / 2) * k,
            ),
          i || c.quadraticCurveTo(p[0] * k, p[1] * k, m[0]!, m[1]!));
      });
      c.closePath();
    };
    c.shadowColor = "rgba(60,0,12,.5)";
    c.shadowBlur = 6 * S.dpr;
    c.shadowOffsetY = 2 * S.dpr;
    blob(1);
    c.fillStyle = shade(
      c.createRadialGradient(-SR * 0.4, -SR * 0.5, SR * 0.1, 0, 0, SR * 1.25),
      [0, "#ea4258"],
      [0.5, "#b3142f"],
      [1, "#6d0619"],
    );
    c.fill();
    c.shadowColor = "transparent";
    c.strokeStyle = shade(
      c.createLinearGradient(-SR, -SR, SR, SR),
      [0, "#5e0414"],
      [1, "#f0586c"],
    );
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, 0, SR * 0.74, 0, TAU);
    c.stroke();
    c.fillStyle = shade(
      c.createRadialGradient(0, SR * 0.3, 0, 0, 0, SR * 0.74),
      [0, "#c21c38"],
      [1, "#930e26"],
    );
    c.beginPath();
    c.arc(0, 0, SR * 0.7, 0, TAU);
    c.fill();
    heartPath(c, -0.7, SR * 0.03 - 0.7, SR * 0.36);
    c.fillStyle = "#f2657a";
    c.fill();
    heartPath(c, 0.7, SR * 0.03 + 0.8, SR * 0.36);
    c.fillStyle = "#5e0414";
    c.fill();
    heartPath(c, 0, SR * 0.03, SR * 0.35);
    c.fillStyle = "#b9183a";
    c.fill();
    c.fillStyle = "rgba(255,236,236,.75)";
    c.beginPath();
    c.ellipse(-SR * 0.62, -SR * 0.62, SR * 0.2, SR * 0.07, -0.8, 0, TAU);
    c.fill();
  }
  const CR = [
    [-1, 0.02],
    [-0.66, 0.2],
    [-0.4, -0.08],
    [-0.1, 0.24],
    [0.16, -0.04],
    [0.45, 0.22],
    [0.7, 0],
    [1, 0.12],
  ] as const;
  // The whole back, for when it is still turning.
  const closed = S.canvas(w, h);
  {
    const c = closed.c;
    c.drawImage(inner.el, 0, 0, w, h);
    c.drawImage(pocket.el, 0, 0, w, h);
    c.shadowColor = "rgba(100,30,40,.4)";
    c.shadowBlur = 6 * S.dpr;
    c.shadowOffsetY = 2 * S.dpr;
    c.drawImage(flapOut.el, 0, 0, w, fh + 4);
    c.shadowColor = "transparent";
    c.drawImage(seal.el, w / 2 - SR * 1.5, fh * 0.9 - SR * 1.5, SR * 3, SR * 3);
  }
  // The flap with the seal on it, drawn again each time the crack grows.
  const flap = S.canvas(w, fh + SR + 6);
  let broken: number | undefined;
  // The letter inside
  const lw = w * 0.88;
  const lh = h * 1.02;
  const note = S.canvas(lw, lh);
  {
    const c = note.c;
    paper(c, lw, lh, [255, 250, 244], 55);
    c.strokeStyle = "rgba(200,70,96,.5)";
    c.lineWidth = 1;
    c.strokeRect(6.5, 6.5, lw - 13, lh - 13);
    heartPath(c, lw / 2, lh * 0.56, w * 0.028);
    c.fillStyle = "#cf2f52";
    c.fill();
    // Where it was folded
    const y = lh / 2;
    c.fillStyle = shade(
      c.createLinearGradient(0, y - 8, 0, y + 8),
      [0, "rgba(120,60,60,0)"],
      [0.48, "rgba(120,60,60,.10)"],
      [0.52, "rgba(255,255,255,.6)"],
      [1, "rgba(255,255,255,0)"],
    );
    c.fillRect(0, y - 8, lw, 16);
    c.fillStyle = "#7a1535";
    c.textAlign = "center";
    const poem = [
      "Roses are red, violets are blue.",
      "This page had no visitors,",
      "then there was you.",
    ];
    const size = w * 0.096;
    c.font = script(size);
    const widest = Math.max(...poem.map((line) => c.measureText(line).width));
    c.font = script(Math.min(size, (size * lw * 0.88) / widest));
    poem.forEach((line, i) =>
      c.fillText(line, lw / 2, lh * (0.175 + i * 0.125)),
    );
  }

  // Turns a picture about a level line, with perspective, one thin strip at a time.
  const turn = (
    c: CanvasRenderingContext2D,
    img: Surface,
    iw: number,
    ih: number,
    angle: number,
    y0: number,
  ) => {
    const n = Math.max(12, Math.ceil(ih / 1.5));
    const D = w * 3.2;
    const co = Math.cos(angle);
    const si = Math.sin(angle);
    const at = (y: number) => {
      const z = 1 / (1 + (y * si) / D);
      return [y * co * z, z] as const;
    };
    for (let i = 0; i < n; i++) {
      const a = (i / n) * ih;
      const b = ((i + 1) / n) * ih;
      const [ya, za] = at(a + y0);
      const [yb] = at(b + y0);
      const top = Math.min(ya, yb);
      const hh = Math.abs(yb - ya) + 0.6;
      if (hh < 0.02) continue;
      if (yb >= ya)
        c.drawImage(
          img.el,
          0,
          a * S.dpr,
          iw * S.dpr,
          (b - a) * S.dpr,
          (-iw / 2) * za,
          top,
          iw * za,
          hh,
        );
      else {
        c.save();
        c.translate(0, top + hh);
        c.scale(1, -1);
        c.drawImage(
          img.el,
          0,
          a * S.dpr,
          iw * S.dpr,
          (b - a) * S.dpr,
          (-iw / 2) * za,
          0,
          iw * za,
          hh,
        );
        c.restore();
      }
    }
  };
  // Folded paper hearts. Two halves beat about the fold; gravity and air do the rest.
  const REDS: RGB[] = [
    [214, 44, 78],
    [236, 92, 116],
    [178, 22, 56],
    [246, 150, 160],
    [226, 62, 92],
  ];
  // `a` is its angle, `beat` how far open its two halves are, and `T` its age
  // when it is gone.
  const hearts: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    s: number;
    c: RGB;
    a: number;
    va: number;
    ph: number;
    f: number;
    beat: number;
    life: number;
    T: number;
    sw: number;
  }[] = [];
  const launch = (x: number, y: number, slow = false) => {
    const a = -Math.PI / 2 + (r() - 0.62) * (slow ? 0.5 : 1.5);
    const v = slow ? 60 : 300 + r() * 520;
    hearts.push({
      x: x + (r() - 0.5) * w * 0.4,
      y,
      vx: Math.cos(a) * v - (slow ? 6 : 60),
      vy: Math.sin(a) * v,
      s: (S.phone ? 7 : 8.5) + r() * (S.phone ? 6 : 9),
      c: REDS[(r() * 5) | 0]!,
      a: (r() - 0.5) * 1.2,
      va: (r() - 0.5) * 3,
      ph: r() * TAU,
      f: 5 + r() * 4,
      beat: 1,
      life: 0,
      T: 7 + r() * 5,
      sw: r() * TAU,
    });
  };
  // How many seconds it has been opening, and whether it opens or closes.
  let open = 0;
  let dir = 0;
  let hold = 0;
  let burst = false;
  let wait = 5;
  let lean = 0;
  let vlean = 0;
  let hover = false;
  const T = { flip: 0.75, crack: 1.05, flap: 1.6, letter: 2.35, end: 2.5 };
  const over = (x: number, y: number) => {
    const co = Math.cos(-tilt);
    const si = Math.sin(-tilt);
    const dx = x - cx;
    const dy = y - cy;
    return (
      Math.abs(dx * co - dy * si) < w / 2 &&
      Math.abs(dx * si + dy * co) < h / 2 + (open > T.flap ? h * 0.5 : 0)
    );
  };
  const co = Math.cos(tilt);
  const si = Math.sin(tilt);
  const closeAt = {
    x: cx + co * (w / 2 - 3) + si * (h / 2 - 3),
    y: cy + si * (w / 2 - 3) - co * (h / 2 - 3),
  };
  return {
    close: closeAt,
    hand: over,
    step(dt) {
      vlean += (-(lean - (hover ? 1 : 0)) * 60 - vlean * 9) * dt;
      lean += vlean * dt;
      if (dir > 0) {
        open = Math.min(T.end, open + dt);
        if (open > T.flap && !burst) {
          burst = true;
          for (let i = 0; i < (S.phone ? 18 : 34); i++)
            launch(cx, cy - h * 0.25);
        }
        if (open >= T.end) {
          hold += dt;
          if (hold > 9) dir = -1;
        }
      } else if (dir < 0) {
        open = Math.max(0, open - dt * 1.25);
        if (!open) {
          dir = 0;
          burst = false;
          hold = 0;
        }
      }
      wait -= dt;
      if (wait < 0) {
        wait = 7 + r() * 4;
        if (hearts.length < 6) launch(cx, cy - h * 0.4, true);
      }
      for (let i = hearts.length; i--;) {
        const p = hearts[i]!;
        p.life += dt;
        const fl = Math.sin(p.life * p.f * 1.35 + p.ph);
        // Each beat of the halves pushes it up a little; between beats it glides and slips sideways.
        p.beat = 0.55 + 0.45 * fl;
        const push =
          Math.max(0, Math.cos(p.life * p.f * 1.35 + p.ph)) *
          clamp(1.3 - (p.life / p.T) * 0.9);
        p.vy += (74 - push * 176) * dt;
        p.vx += Math.sin(p.life * 1.3 + p.sw) * 34 * dt;
        const drag = Math.hypot(p.vx, p.vy) > 160 ? 0.955 : 0.985;
        p.vx *= drag;
        p.vy *= drag;
        p.va += (-p.a * 3 + p.vx * 0.012 - p.va * 1.6) * dt;
        p.a += p.va * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life > p.T || p.y > H + 30) hearts.splice(i, 1);
      }
    },
    move(x, y, px, py) {
      hover = over(x, y);
      for (const p of hearts) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < 70) {
          p.vx += (x - px) * 2.2 * (1 - d / 70);
          p.vy += (y - py) * 2.2 * (1 - d / 70);
        }
      }
    },
    down(x, y) {
      if (!over(x, y)) return;
      if (dir > 0 && open >= T.end) {
        dir = -1;
      } else if (dir <= 0) {
        dir = 1;
        hold = 0;
        burst = false;
      }
    },
    pose() {
      dir = 1;
      for (let i = 0; i < 60 * 3.6; i++) this.step(1 / 60, i / 60);
    },
    draw(c) {
      const p = open;
      const flip = smooth(0, T.flip, p) * Math.PI;
      const back = flip > Math.PI / 2;
      const brk = smooth(T.flip, T.crack, p);
      const fl = smooth(T.crack - 0.05, T.flap, p) * Math.PI;
      const up = smooth(T.flap - 0.15, T.letter, p);
      const lift = Math.sin(flip) * 34 + lean * 4;
      c.save();
      c.translate(cx, cy - lift);
      c.rotate(tilt + lean * 0.015);
      // Shadow on the page
      c.save();
      c.translate(0, lift * 0.8 + 5);
      c.shadowColor = dark ? "rgba(0,0,0,.75)" : "rgba(90,30,50,.34)";
      c.shadowBlur = (12 + lift * 0.6) * S.dpr;
      c.shadowOffsetY = 6 * S.dpr;
      c.fillStyle = dark ? "#0b0608" : "#d9b7b4";
      const sq = Math.max(0.05, Math.abs(Math.cos(flip)));
      c.beginPath();
      c.roundRect(-w / 2 + 3, (-h / 2 + 3) * sq, w - 6, (h - 8) * sq, 5);
      c.fill();
      c.restore();
      if (!back) turn(c, front, w, h, flip, -h / 2);
      else {
        const f2 = flip - Math.PI;
        if (f2 < -0.02) {
          // still turning: the whole back at once
          turn(c, closed, w, h, f2, -h / 2);
        } else {
          c.drawImage(inner.el, -w / 2, -h / 2, w, h);
          const flapOpen = fl > Math.PI / 2;
          if (flapOpen) {
            c.save();
            c.translate(0, -h / 2);
            turn(c, flapIn, w, fh + 4, fl, 0);
            c.restore();
          }
          // The letter slides up from behind the pocket
          const ly = -h / 2 + 8 - up * h * 0.53;
          c.save();
          if (up > 0) {
            c.shadowColor = "rgba(70,10,24,.35)";
            c.shadowBlur = 7 * S.dpr;
            c.shadowOffsetY = 2 * S.dpr;
          }
          c.beginPath();
          c.rect(-w / 2, -h * 1.6, w, h * 1.6 + h / 2 - 6);
          c.clip();
          c.drawImage(note.el, -lw / 2, ly, lw, lh);
          c.restore();
          c.drawImage(pocket.el, -w / 2, -h / 2, w, h);
          // Where the seal was: a faint ring of wax, and crumbs that drop off it
          const sy = -h / 2 + fh * 0.9;
          if (brk > 0) {
            c.save();
            c.translate(0, sy);
            c.strokeStyle = `rgba(178,28,60,${0.3 * brk})`;
            c.lineWidth = 1.6;
            for (const [q0, q1] of [
              [0.3, 1.5],
              [1.9, 2.7],
              [3.3, 4],
              [5.2, 6],
            ] as const) {
              c.beginPath();
              c.arc(0, 0, SR * 0.8, q0, q1);
              c.stroke();
            }
            c.fillStyle = "#a5122e";
            for (const [x, y, k] of [
              [-0.5, 0.72, 2.2],
              [0.35, 0.8, 1.7],
              [0.78, 0.2, 1.4],
              [-0.82, 0.1, 1.5],
            ] as const) {
              c.beginPath();
              c.moveTo(x * SR - k, y * SR);
              c.lineTo(x * SR, y * SR - k);
              c.lineTo(x * SR + k * 1.2, y * SR + k * 0.4);
              c.lineTo(x * SR, y * SR + k);
              c.fill();
            }
            c.restore();
          }
          if (!flapOpen) {
            c.save();
            c.translate(0, -h / 2);
            c.shadowColor = "rgba(100,30,40,.42)";
            c.shadowBlur = (6 + 16 * Math.sin(fl)) * S.dpr;
            c.shadowOffsetY = (2 + 9 * Math.sin(fl)) * S.dpr;
            const g = flap.c;
            if (broken !== brk) {
              broken = brk;
              g.clearRect(0, 0, w, fh + SR + 6);
              g.drawImage(flapOut.el, 0, 0, w, fh + 4);
              g.save();
              g.translate(w / 2, fh * 0.9);
              const pop = 1 + 0.09 * Math.sin(brk * Math.PI);
              g.scale(pop, pop);
              g.drawImage(seal.el, -SR * 1.5, -SR * 1.5, SR * 3, SR * 3);
              if (brk > 0) {
                for (const [d, col] of [
                  [0, "rgba(60,0,12,.85)"],
                  [1, "rgba(255,170,180,.5)"],
                ] as const) {
                  g.strokeStyle = col;
                  g.lineWidth = 1.3;
                  g.lineJoin = "round";
                  g.beginPath();
                  CR.forEach(([x, y], i) => {
                    const xx = lerp(-SR, SR * 1.0, (x + 1) / 2);
                    if ((x + 1) / 2 <= brk) g.lineTo(xx, y * SR + d);
                  });
                  g.stroke();
                }
              }
              g.restore();
            }
            if (fl < 0.01) c.drawImage(flap.el, -w / 2, 0, w, fh + SR + 6);
            else {
              c.shadowColor = "transparent";
              turn(c, flap, w, fh + SR + 6, fl, 0);
            }
            c.restore();
          }
        }
      }
      c.restore();
      c.save();
      c.globalAlpha = 1 - 0.75 * Math.sin(flip);
      closeMark(c, closeAt.x, closeAt.y, [178, 28, 60], [250, 226, 220]);
      c.restore();
      for (const q of hearts) {
        const fade = clamp((q.T - q.life) * 1.2) * clamp(q.life * 8);
        const fold = Math.acos(clamp(q.beat, 0.12, 1));
        const k = Math.cos(fold);
        c.save();
        c.globalAlpha = fade;
        c.translate(q.x, q.y);
        c.rotate(q.a);
        const s = q.s * clamp(q.life * 3.2 + 0.25);
        c.shadowColor = dark ? "rgba(0,0,0,.5)" : "rgba(120,30,50,.22)";
        c.shadowBlur = 5 * S.dpr;
        c.shadowOffsetY = 4 * S.dpr;
        for (const side of [-1, 1]) {
          const light = side < 0 ? 0.26 * k + 0.08 : -0.3 * (1 - k) - 0.06;
          c.save();
          c.scale(side * Math.max(0.12, k), 1);
          c.transform(1, side * -0.16 * Math.sin(fold), 0, 1, 0, 0);
          c.beginPath();
          c.moveTo(0, s * 0.92);
          c.bezierCurveTo(
            s * 0.35,
            s * 0.6,
            s * 1.02,
            s * 0.22,
            s * 1.02,
            -s * 0.3,
          );
          c.bezierCurveTo(
            s * 1.02,
            -s * 0.98,
            s * 0.22,
            -s * 1.02,
            0,
            -s * 0.42,
          );
          c.closePath();
          const g = c.createLinearGradient(0, 0, s, 0);
          const col: RGB =
            light > 0
              ? mix(q.c, [255, 255, 255], light)
              : mix(q.c, [50, 0, 16], -light);
          g.addColorStop(0, rgba(mix(col, [50, 0, 16], 0.16)));
          g.addColorStop(0.3, rgba(col));
          g.addColorStop(1, rgba(mix(col, [255, 240, 236], 0.12)));
          c.fillStyle = g;
          c.fill();
          c.restore();
          c.shadowColor = "transparent";
        }
        c.strokeStyle = "rgba(255,255,255,.35)";
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(0, -s * 0.42);
        c.lineTo(0, s * 0.9);
        c.stroke();
        c.restore();
      }
    },
  };
}
