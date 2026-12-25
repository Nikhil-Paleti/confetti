import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface KitePalette {
  light: readonly [RGB, RGB];
  dark: readonly [RGB, RGB];
  tail: RGB;
}

const PALETTES: readonly KitePalette[] = [
  {
    light: [
      [234, 88, 12], // saffron
      [245, 158, 11], // gold
    ],
    dark: [
      [251, 146, 60],
      [253, 224, 71],
    ],
    tail: [249, 115, 22],
  },
  {
    light: [
      [219, 39, 119], // magenta
      [244, 114, 182], // rose
    ],
    dark: [
      [244, 114, 182],
      [251, 207, 232],
    ],
    tail: [236, 72, 153],
  },
  {
    light: [
      [13, 148, 136], // peacock teal
      [45, 212, 191], // mint
    ],
    dark: [
      [45, 212, 191],
      [153, 246, 228],
    ],
    tail: [20, 184, 166],
  },
  {
    light: [
      [190, 18, 60], // crimson
      [245, 158, 11], // amber
    ],
    dark: [
      [251, 113, 133],
      [252, 211, 77],
    ],
    tail: [244, 63, 94],
  },
  {
    light: [
      [29, 78, 216], // cobalt
      [56, 189, 248], // sky
    ],
    dark: [
      [96, 165, 250],
      [186, 230, 253],
    ],
    tail: [56, 189, 248],
  },
];

interface TailNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

interface Kite {
  fx: number;
  fy: number;
  anchorFx: number;
  size: number;
  paletteIdx: number;
  phase: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  taut: number;
  tail: TailNode[];
}

const SLOTS = [
  { fx: 0.045, fy: 0.65, anchorFx: 0.025, size: 19, paletteIdx: 0 },
  { fx: 0.095, fy: 0.8, anchorFx: 0.075, size: 16, paletteIdx: 2 },
  { fx: 0.79, fy: 0.72, anchorFx: 0.76, size: 17, paletteIdx: 1 },
  { fx: 0.88, fy: 0.63, anchorFx: 0.85, size: 20, paletteIdx: 4 },
  { fx: 0.945, fy: 0.75, anchorFx: 0.925, size: 15, paletteIdx: 3 },
] as const;

const TAIL_NODES = 6;
const TAIL_SEG = 7.5;

function createTail(x: number, y: number): TailNode[] {
  return Array.from({ length: TAIL_NODES }, (_, i) => ({
    x: x - i * 2.5,
    y: y + i * TAIL_SEG,
    ox: x - i * 2.5,
    oy: y + i * TAIL_SEG,
  }));
}

/**
 * Makar Sankranti / Pongal — geometric Indian patang diamond kites flying in
 * the outer side margins and lower band with Verlet-physics whipping silk
 * tails and catenary sagging manjha strings. Moving the mouse sends gusts;
 * clicking open space sends an upward thermal lift.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const kites: Kite[] = SLOTS.map((slot, i) => {
    const x = slot.fx * width;
    const y = slot.fy * height;
    return {
      ...slot,
      phase: i * 1.37,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: i % 2 === 0 ? -0.14 : 0.12,
      taut: 0,
      tail: createTail(x, y + slot.size * 1.3),
    };
  });

  const drawKite = (c: CanvasRenderingContext2D, k: Kite, t: number) => {
    const dark = isDarkMode();
    const pal = PALETTES[k.paletteIdx]!;
    const [p1, p2] = dark ? pal.dark : pal.light;
    const anchorX = k.anchorFx * width;
    const anchorY = height + 2;

    // 1. Catenary sagging manjha string (pulls taut during gusts)
    const midX =
      (k.x + anchorX) * 0.5 +
      (k.x < width * 0.5 ? -18 : 18) * (1 - k.taut * 0.7);
    const slack =
      (32 + Math.sin(t * 0.0014 + k.phase) * 6) * (1 - k.taut * 0.72);
    const midY = (k.y + anchorY) * 0.5 + slack;
    c.strokeStyle = dark
      ? "rgba(226, 232, 240, 0.24)"
      : "rgba(51, 65, 85, 0.22)";
    c.lineWidth = 1.05;
    c.beginPath();
    c.moveTo(anchorX, anchorY);
    c.quadraticCurveTo(midX, midY, k.x, k.y + k.size * 0.25);
    c.stroke();

    // 2. Verlet-physics silk tail ribbon trailing behind the pooch
    c.strokeStyle = rgba(pal.tail, dark ? 0.75 : 0.65);
    c.lineWidth = 2.0;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(k.tail[0]!.x, k.tail[0]!.y);
    for (let i = 1; i < k.tail.length; i++) {
      const prev = k.tail[i - 1]!;
      const cur = k.tail[i]!;
      const cx = (prev.x + cur.x) * 0.5;
      const cy = (prev.y + cur.y) * 0.5;
      c.quadraticCurveTo(prev.x, prev.y, cx, cy);
    }
    const last = k.tail[k.tail.length - 1]!;
    c.lineTo(last.x, last.y);
    c.stroke();

    // Tiny bow accents along the ribbon tail
    for (const idx of [2, 4]) {
      const tn = k.tail[idx]!;
      c.fillStyle = rgba(p2, dark ? 0.88 : 0.82);
      c.beginPath();
      c.arc(tn.x, tn.y, 1.9, 0, Math.PI * 2);
      c.fill();
    }

    // 3. Minimalist geometric patang diamond + bamboo spars + triangular pooch
    const s = k.size;
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.angle);

    // Triangular paper tail (pooch)
    c.fillStyle = rgba(p2, dark ? 0.85 : 0.82);
    c.beginPath();
    c.moveTo(0, s * 0.9);
    c.lineTo(-s * 0.34, s * 1.38);
    c.lineTo(s * 0.34, s * 1.38);
    c.closePath();
    c.fill();

    // Left paper facet
    c.fillStyle = rgba(p1, dark ? 0.92 : 0.9);
    c.beginPath();
    c.moveTo(0, -s);
    c.lineTo(s * 0.92, 0);
    c.lineTo(0, s);
    c.lineTo(-s * 0.92, 0);
    c.closePath();
    c.fill();

    // Right contrasting facet for crisp paper fold
    c.fillStyle = rgba(p2, dark ? 0.68 : 0.58);
    c.beginPath();
    c.moveTo(0, -s);
    c.lineTo(s * 0.92, 0);
    c.lineTo(0, s * 0.16);
    c.closePath();
    c.fill();

    // Lower contrasting wedge
    c.fillStyle = rgba(p2, dark ? 0.35 : 0.32);
    c.beginPath();
    c.moveTo(-s * 0.92, 0);
    c.lineTo(0, s * 0.16);
    c.lineTo(0, s);
    c.closePath();
    c.fill();

    // Delicate vertical spine + curved bamboo spar (kamani)
    c.strokeStyle = dark
      ? "rgba(255, 251, 235, 0.72)"
      : "rgba(255, 255, 255, 0.82)";
    c.lineWidth = 1.15;
    c.beginPath();
    c.moveTo(0, -s * 0.96);
    c.lineTo(0, s * 0.96);
    c.moveTo(-s * 0.88, 0);
    c.quadraticCurveTo(0, -s * 0.44, s * 0.88, 0);
    c.stroke();

    c.restore();
  };

  const renderAll = (t: number) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const k of kites) drawKite(ctx, k, t);
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
    if (still) {
      for (const k of kites) {
        k.x = k.fx * width;
        k.y = k.fy * height;
        k.tail = createTail(
          k.x - Math.sin(k.angle) * k.size * 1.38,
          k.y + Math.cos(k.angle) * k.size * 1.38,
        );
      }
      renderAll(0);
    }
  });

  if (still) {
    renderAll(0);
    return () => {
      stopResize();
      canvas.remove();
    };
  }

  let lastX: number | undefined;
  let lastY: number | undefined;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const vx =
      lastX === undefined ? 0 : Math.max(-20, Math.min(20, e.clientX - lastX));
    const vy =
      lastY === undefined ? 0 : Math.max(-20, Math.min(20, e.clientY - lastY));
    lastX = e.clientX;
    lastY = e.clientY;

    for (const k of kites) {
      const dx = k.x - e.clientX;
      const dy = k.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 220 && dist > 1) {
        const push = (1 - dist / 220) * 1.25;
        k.vx += (dx / dist) * push + vx * 0.14;
        k.vy += (dy / dist) * push * 0.65 + vy * 0.1 - 0.35 * push;
        k.taut = Math.min(1, k.taut + push * 0.6);
      }
    }
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    // Upward thermal gust across nearby kites
    for (const k of kites) {
      const dx = k.x - e.clientX;
      const dy = k.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(260, width * 0.35);
      if (dist < reach) {
        const strength = (1 - dist / reach) * 4.2;
        k.vy -= strength;
        k.vx += (dx >= 0 ? 1 : -1) * strength * 0.45;
        k.taut = 1;
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    const windX = Math.sin(now * 0.0009) * 0.18 + Math.cos(now * 0.0021) * 0.08;

    for (const k of kites) {
      const homeX = k.fx * width + Math.sin(now * 0.001 + k.phase) * 18;
      const homeY = k.fy * height + Math.cos(now * 0.0013 + k.phase) * 12;

      k.vx += (homeX - k.x) * 0.02 + windX * 0.12;
      k.vy += (homeY - k.y) * 0.022;
      k.vx *= 0.91;
      k.vy *= 0.91;
      k.x = Math.max(28, Math.min(width - 28, k.x + k.vx));
      k.y = Math.max(height * 0.48, Math.min(height - 54, k.y + k.vy));
      k.taut = Math.max(0, k.taut - 0.025);

      const targetAngle =
        Math.max(-0.55, Math.min(0.55, k.vx * 0.085)) +
        Math.sin(now * 0.0015 + k.phase) * 0.11;
      k.angle += (targetAngle - k.angle) * 0.12;

      // Pin tail node 0 to bottom tip of pooch
      const tailX = k.x - Math.sin(k.angle) * k.size * 1.38;
      const tailY = k.y + Math.cos(k.angle) * k.size * 1.38;
      const root = k.tail[0]!;
      root.x = tailX;
      root.y = tailY;
      root.ox = tailX;
      root.oy = tailY;

      // Verlet integration on silk tail ribbon
      for (let i = 1; i < k.tail.length; i++) {
        const tn = k.tail[i]!;
        const tvx = (tn.x - tn.ox) * 0.88;
        const tvy = (tn.y - tn.oy) * 0.88;
        tn.ox = tn.x;
        tn.oy = tn.y;
        const flutter = Math.sin(now * 0.007 + k.phase + i * 0.9) * 0.28;
        tn.x += tvx + windX + flutter - k.vx * 0.08;
        tn.y += tvy + 0.34;
      }

      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < k.tail.length - 1; i++) {
          const a = k.tail[i]!;
          const b = k.tail[i + 1]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - TAIL_SEG) / d;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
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

export const sankranti: Theme = {
  id: "sankranti",
  name: "Makar Sankranti / Pongal",
  greeting: "Happy Sankranti!",
  when: "Jan 14 – Jan 15",
  accent: "#f97316",
  runsOn: schedule.sankranti,
  css: baseCss,
  start,
};
