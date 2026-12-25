import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface PaperPalette {
  light: readonly [RGB, RGB, RGB]; // lit wing, mid fold, shadow keel
  dark: readonly [RGB, RGB, RGB];
  trail: RGB;
}

const PALETTES: readonly PaperPalette[] = [
  {
    // Rose paper
    light: [
      [251, 113, 133],
      [225, 29, 72],
      [159, 18, 57],
    ],
    dark: [
      [253, 164, 175],
      [244, 63, 94],
      [190, 18, 60],
    ],
    trail: [244, 63, 94],
  },
  {
    // Blush vellum
    light: [
      [255, 228, 230],
      [253, 164, 175],
      [225, 112, 132],
    ],
    dark: [
      [255, 241, 242],
      [251, 113, 133],
      [190, 72, 100],
    ],
    trail: [251, 113, 133],
  },
  {
    // Terracotta coral
    light: [
      [251, 146, 120],
      [225, 78, 68],
      [165, 42, 42],
    ],
    dark: [
      [253, 186, 164],
      [248, 113, 113],
      [185, 58, 58],
    ],
    trail: [244, 114, 104],
  },
  {
    // Wine / plum silk
    light: [
      [232, 121, 168],
      [190, 24, 93],
      [131, 24, 67],
    ],
    dark: [
      [249, 168, 212],
      [236, 72, 153],
      [157, 23, 77],
    ],
    trail: [236, 72, 153],
  },
];

interface Origami {
  kind: "plane" | "heart";
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  paletteIdx: number;
  phase: number;
  angle: number;
  bank: number;
  launched?: boolean;
  trail: { x: number; y: number }[];
}

/**
 * Valentine's Day — minimalist folded origami paper planes & geometric
 * origami hearts with dynamic facet lighting gliding along the bottom band and
 * outer margins, leaving whisper-thin glide trails. Mouse slipstream lifts and
 * banks nearby pieces; clicking open lower space launches a new paper plane.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const pieces: Origami[] = [
    {
      kind: "plane",
      x: width * 0.08,
      y: height * 0.88,
      vx: 0.95,
      vy: -0.06,
      size: 17,
      paletteIdx: 0,
      phase: 0.2,
      angle: 0,
      bank: 0,
      trail: [],
    },
    {
      kind: "heart",
      x: width * 0.16,
      y: height * 0.93,
      vx: 0.45,
      vy: -0.04,
      size: 14,
      paletteIdx: 1,
      phase: 1.4,
      angle: 0,
      bank: 0,
      trail: [],
    },
    {
      kind: "plane",
      x: width * 0.34,
      y: height * 0.92,
      vx: 1.1,
      vy: -0.05,
      size: 15,
      paletteIdx: 2,
      phase: 2.3,
      angle: 0,
      bank: 0,
      trail: [],
    },
    {
      kind: "heart",
      x: width * 0.56,
      y: height * 0.9,
      vx: -0.4,
      vy: 0.03,
      size: 13,
      paletteIdx: 3,
      phase: 3.1,
      angle: 0,
      bank: 0,
      trail: [],
    },
    {
      kind: "plane",
      x: width * 0.72,
      y: height * 0.88,
      vx: -0.92,
      vy: -0.05,
      size: 18,
      paletteIdx: 1,
      phase: 4.0,
      angle: Math.PI,
      bank: 0,
      trail: [],
    },
    {
      kind: "heart",
      x: width * 0.89,
      y: height * 0.86,
      vx: -0.35,
      vy: 0.04,
      size: 15,
      paletteIdx: 0,
      phase: 4.9,
      angle: 0,
      bank: 0,
      trail: [],
    },
    {
      kind: "plane",
      x: width * 0.93,
      y: height * 0.93,
      vx: -0.82,
      vy: -0.06,
      size: 14,
      paletteIdx: 3,
      phase: 5.7,
      angle: Math.PI,
      bank: 0,
      trail: [],
    },
  ];

  const drawPlane = (c: CanvasRenderingContext2D, p: Origami) => {
    const dark = isDarkMode();
    const pal = PALETTES[p.paletteIdx]!;
    const [lit, mid, shade] = dark ? pal.dark : pal.light;
    const s = p.size;
    const wing = 0.62 + Math.sin(p.phase * 1.4) * 0.1 + p.bank * 0.25;

    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle);

    // Upper wing facet
    c.fillStyle = rgba(lit, dark ? 0.92 : 0.94);
    c.beginPath();
    c.moveTo(s * 1.2, 0);
    c.lineTo(-s * 0.95, -s * wing);
    c.lineTo(-s * 0.45, 0);
    c.closePath();
    c.fill();

    // Central paper keel fold (deepest shadow)
    c.fillStyle = rgba(shade, dark ? 0.88 : 0.85);
    c.beginPath();
    c.moveTo(s * 1.2, 0);
    c.lineTo(-s * 0.45, 0);
    c.lineTo(-s * 0.62, s * 0.34);
    c.closePath();
    c.fill();

    // Lower wing facet
    c.fillStyle = rgba(mid, dark ? 0.9 : 0.9);
    c.beginPath();
    c.moveTo(s * 1.2, 0);
    c.lineTo(-s * 0.62, s * 0.34);
    c.lineTo(-s * 0.95, s * (wing * 0.72));
    c.closePath();
    c.fill();

    // Crisp crease highlight along top ridge
    c.strokeStyle = dark
      ? "rgba(255, 241, 242, 0.42)"
      : "rgba(255, 255, 255, 0.65)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(s * 1.18, 0);
    c.lineTo(-s * 0.45, 0);
    c.stroke();

    c.restore();
  };

  const drawOrigamiHeart = (
    c: CanvasRenderingContext2D,
    p: Origami,
    t: number,
  ) => {
    const dark = isDarkMode();
    const pal = PALETTES[p.paletteIdx]!;
    const [lit, mid, shade] = dark ? pal.dark : pal.light;
    const s = p.size;
    const tilt = Math.sin(t * 0.0014 + p.phase) * 0.16 + p.bank * 0.3;
    const spinScale = 0.84 + 0.16 * Math.cos(t * 0.0018 + p.phase);

    c.save();
    c.translate(p.x, p.y);
    c.rotate(tilt);
    c.scale(spinScale, 1);

    // Left upper triangle
    c.fillStyle = rgba(lit, dark ? 0.9 : 0.92);
    c.beginPath();
    c.moveTo(0, -s * 0.32);
    c.lineTo(-s * 0.88, -s * 0.36);
    c.lineTo(-s * 0.52, -s * 0.92);
    c.closePath();
    c.fill();

    // Right upper triangle
    c.fillStyle = rgba(mid, dark ? 0.88 : 0.9);
    c.beginPath();
    c.moveTo(0, -s * 0.32);
    c.lineTo(s * 0.52, -s * 0.92);
    c.lineTo(s * 0.88, -s * 0.36);
    c.closePath();
    c.fill();

    // Inner fold connecting lobes to center crease
    c.fillStyle = rgba(mid, dark ? 0.78 : 0.82);
    c.beginPath();
    c.moveTo(0, -s * 0.32);
    c.lineTo(-s * 0.88, -s * 0.36);
    c.lineTo(0, s * 0.9);
    c.closePath();
    c.fill();

    // Right lower shadow facet
    c.fillStyle = rgba(shade, dark ? 0.86 : 0.86);
    c.beginPath();
    c.moveTo(0, -s * 0.32);
    c.lineTo(s * 0.88, -s * 0.36);
    c.lineTo(0, s * 0.9);
    c.closePath();
    c.fill();

    // Crisp fold edge
    c.strokeStyle = dark
      ? "rgba(255, 241, 242, 0.35)"
      : "rgba(255, 255, 255, 0.55)";
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(0, -s * 0.32);
    c.lineTo(0, s * 0.88);
    c.moveTo(-s * 0.86, -s * 0.36);
    c.lineTo(s * 0.86, -s * 0.36);
    c.stroke();

    c.restore();
  };

  const renderAll = (t: number) => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);

    for (const p of pieces) {
      // Whisper-thin fading glide trail
      if (p.trail.length > 1) {
        const pal = PALETTES[p.paletteIdx]!;
        for (let i = 1; i < p.trail.length; i++) {
          const p0 = p.trail[i - 1]!;
          const p1 = p.trail[i]!;
          const frac = i / p.trail.length;
          ctx.strokeStyle = rgba(pal.trail, frac * (dark ? 0.28 : 0.22));
          ctx.lineWidth = frac * 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      if (p.kind === "plane") drawPlane(ctx, p);
      else drawOrigamiHeart(ctx, p, t);
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
    if (still) renderAll(0);
  });

  if (still) {
    renderAll(0);
    return () => {
      stopResize();
      canvas.remove();
    };
  }

  let lastMx = 0;
  let lastMy = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const vx = Math.max(-18, Math.min(18, e.clientX - lastMx));
    const vy = Math.max(-18, Math.min(18, e.clientY - lastMy));
    lastMx = e.clientX;
    lastMy = e.clientY;

    for (const p of pieces) {
      const dx = p.x - e.clientX;
      const dy = p.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 160 && dist > 1) {
        const lift = (1 - dist / 160) * 0.45;
        p.vx += vx * 0.03 * lift + (dx / dist) * lift * 0.35;
        p.vy += vy * 0.03 * lift - lift * 0.65;
        p.bank = Math.max(
          -1,
          Math.min(1, p.bank + (vx >= 0 ? 0.25 : -0.25) * lift),
        );
      }
    }
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    if (pieces.length >= 13) {
      const idx = pieces.findIndex((p) => p.launched);
      if (idx !== -1) pieces.splice(idx, 1);
    }
    const dir = e.clientX < width * 0.5 ? 1 : -1;
    pieces.push({
      kind: "plane",
      x: e.clientX,
      y: Math.max(height * 0.62, Math.min(height - 32, e.clientY)),
      vx: dir * (2.6 + Math.random() * 1.1),
      vy: -0.9 - Math.random() * 0.6,
      size: 16,
      paletteIdx: Math.floor(Math.random() * PALETTES.length),
      phase: Math.random() * Math.PI * 2,
      angle: dir > 0 ? -0.3 : Math.PI + 0.3,
      bank: dir * 0.5,
      launched: true,
      trail: [],
    });
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i]!;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > (p.kind === "plane" ? 18 : 10)) p.trail.shift();

      const cruiseDir = p.vx >= 0 ? 1 : -1;
      if (p.kind === "plane") {
        const targetVx = cruiseDir * (0.85 + (p.paletteIdx % 3) * 0.16);
        const targetVy = Math.sin(now * 0.0016 + p.phase) * 0.24;
        p.vx += (targetVx - p.vx) * 0.025;
        p.vy += (targetVy - p.vy) * 0.035;
        p.x += p.vx;
        p.y += p.vy;

        // Soft floor/ceiling band cushion so ambient planes stay low (85–96%)
        const minY = height * 0.85;
        const maxY = height - 24;
        if (p.y < minY) p.vy += (minY - p.y) * 0.012;
        if (p.y > maxY) p.vy -= (p.y - maxY) * 0.018;

        p.angle = Math.atan2(p.vy, p.vx);
      } else {
        const targetVx = cruiseDir * (0.38 + (p.paletteIdx % 2) * 0.12);
        p.vx += (targetVx - p.vx) * 0.02;
        p.vy += (Math.sin(now * 0.0015 + p.phase) * 0.14 - p.vy) * 0.04;
        p.x += p.vx;
        p.y += p.vy;

        const minY = height * 0.86;
        const maxY = height - 24;
        if (p.y < minY) p.vy += (minY - p.y) * 0.012;
        if (p.y > maxY) p.vy -= (p.y - maxY) * 0.018;
      }

      p.bank *= 0.94;

      if (p.x > width + 48) {
        if (p.launched) {
          pieces.splice(i, 1);
          continue;
        }
        p.x = -40;
        p.trail = [];
      } else if (p.x < -48) {
        if (p.launched) {
          pieces.splice(i, 1);
          continue;
        }
        p.x = width + 40;
        p.trail = [];
      }
    }

    renderAll(now);
  };

  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    canvas.remove();
  };
}

export const valentine: Theme = {
  id: "valentine",
  name: "Valentine's Day",
  greeting: "Happy Valentine's Day!",
  when: "Feb 14",
  accent: "#f43f5e",
  runsOn: schedule.valentine,
  css: baseCss,
  start,
};
