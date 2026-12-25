import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

/** Six authentic gulal powder pigments (R, G, B). */
const GULAL: readonly RGB[] = [
  [233, 30, 128], // magenta
  [247, 158, 22], // marigold
  [14, 178, 166], // turquoise
  [147, 51, 234], // royal violet
  [242, 84, 45], // vermilion
  [250, 204, 21], // turmeric
];

interface Cloud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  life: number;
  maxLife: number;
  alpha: number;
  colorIdx: number;
  phase: number;
}

interface Grain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  colorIdx: number;
  phase: number;
}

/**
 * Holi — velvety gulal powder clouds & fine pigment grains blended with
 * `multiply` on light paper and `screen` on dark backgrounds so page text stays
 * razor-sharp. Moving the mouse throws trailing pigment puffs (rotating colors
 * every ~260px of travel), clicking throws a radial burst, and clouds passing
 * near the floor signpost softly tint its rim.
 */
function start(): () => void {
  const handle = createCanvas("confetti-canvas confetti-blend");
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const clouds: Cloud[] = [];
  const grains: Grain[] = [];
  const maxClouds = 140;
  const maxGrains = 320;

  let colorIdx = 0;
  let traveled = 0;
  let lastMx: number | undefined;
  let lastMy: number | undefined;
  let signpostEl: HTMLElement | null = null;
  let lastTint = "";
  let lastAmbient = 0;
  let ambientCorner = 0;

  const spawnPuff = (
    x: number,
    y: number,
    baseVx: number,
    baseVy: number,
    ci: number,
    scale = 1,
    burst = false,
  ) => {
    const cloudCount = burst ? 9 : 2;
    for (let i = 0; i < cloudCount; i++) {
      if (clouds.length >= maxClouds) clouds.shift();
      const angle = burst
        ? (Math.PI * 2 * i) / cloudCount + (Math.random() - 0.5) * 0.45
        : Math.random() * Math.PI * 2;
      const spd =
        (burst ? 1.1 + Math.random() * 2.2 : 0.25 + Math.random() * 0.65) *
        scale;
      clouds.push({
        x: x + (Math.random() - 0.5) * 14 * scale,
        y: y + (Math.random() - 0.5) * 14 * scale,
        vx: baseVx * 0.28 + Math.cos(angle) * spd,
        vy: baseVy * 0.28 + Math.sin(angle) * spd - (burst ? 0.25 : 0.08),
        r: (burst ? 22 + Math.random() * 26 : 18 + Math.random() * 20) * scale,
        grow: (burst ? 0.68 : 0.48) * scale,
        life: 0,
        maxLife: burst ? 95 + Math.random() * 45 : 78 + Math.random() * 40,
        alpha: burst ? 0.26 : 0.2,
        colorIdx: burst ? (ci + (i % 3)) % GULAL.length : ci,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const grainCount = burst ? 36 : 7;
    for (let i = 0; i < grainCount; i++) {
      if (grains.length >= maxGrains) grains.shift();
      const angle = Math.random() * Math.PI * 2;
      const spd =
        (burst ? 1.4 + Math.random() * 3.8 : 0.5 + Math.random() * 1.9) * scale;
      grains.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: baseVx * 0.36 + Math.cos(angle) * spd,
        vy: baseVy * 0.36 + Math.sin(angle) * spd - 0.35,
        size: 1.1 + Math.random() * 2.1,
        life: 0,
        maxLife: burst ? 85 + Math.random() * 50 : 65 + Math.random() * 40,
        colorIdx: burst
          ? (ci + Math.floor(Math.random() * 3)) % GULAL.length
          : ci,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  const spawnCornerPuff = (idx: number) => {
    const spots: readonly (readonly [number, number, number, number])[] = [
      [width * 0.08, height * 0.9, 1.3, -1.1],
      [width * 0.92, height * 0.84, -1.2, -1.0],
      [width * 0.14, height * 0.78, 1.1, -0.7],
      [width * 0.86, height * 0.74, -1.0, -0.8],
    ];
    const [sx, sy, vx, vy] = spots[idx % spots.length]!;
    spawnPuff(sx, sy, vx, vy, (idx * 2) % GULAL.length, 1.05, true);
  };

  const drawStatic = () => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);
    const puffs: readonly (readonly [number, number, number, number])[] = [
      [width * 0.07, height * 0.92, 92, 0],
      [width * 0.14, height * 0.84, 70, 1],
      [width * 0.91, height * 0.88, 96, 2],
      [width * 0.84, height * 0.8, 66, 3],
      [width * 0.32, height * 0.95, 76, 4],
      [width * 0.68, height * 0.94, 78, 5],
    ];
    for (const [px, py, rad, ci] of puffs) {
      const rgb = GULAL[ci]!;
      const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
      g.addColorStop(0, rgba(rgb, dark ? 0.34 : 0.24));
      g.addColorStop(0.55, rgba(rgb, dark ? 0.16 : 0.11));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
    if (still) drawStatic();
  });

  if (still) {
    drawStatic();
    return () => {
      stopResize();
      canvas.remove();
    };
  }

  // Opening bottom-corner gulal puffs so the screen feels alive on load.
  const t1 = setTimeout(() => spawnCornerPuff(0), 120);
  const t2 = setTimeout(() => spawnCornerPuff(1), 420);

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (lastMx === undefined || lastMy === undefined) {
      lastMx = e.clientX;
      lastMy = e.clientY;
      return;
    }
    const dx = e.clientX - lastMx;
    const dy = e.clientY - lastMy;
    const dist = Math.hypot(dx, dy);
    lastMx = e.clientX;
    lastMy = e.clientY;
    if (dist < 4) return;

    traveled += dist;
    if (traveled >= 260) {
      traveled = 0;
      colorIdx = (colorIdx + 1) % GULAL.length;
    }
    const vx = Math.max(-10, Math.min(10, dx * 0.22));
    const vy = Math.max(-10, Math.min(10, dy * 0.22));
    spawnPuff(e.clientX, e.clientY, vx, vy, colorIdx, 0.85, false);
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    const ci = colorIdx;
    colorIdx = (colorIdx + 1) % GULAL.length;
    spawnPuff(e.clientX, e.clientY, 0, -0.8, ci, 1.05, true);
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  let raf = 0;
  lastAmbient = performance.now();

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !ctx) return;

    if (now - lastAmbient > 3200) {
      lastAmbient = now;
      spawnCornerPuff(ambientCorner++);
    }

    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);

    if (!signpostEl) {
      signpostEl = document.querySelector<HTMLElement>(
        ".confetti-signpost--holi",
      );
    }
    const spRect = signpostEl?.getBoundingClientRect();
    const spCx = spRect ? spRect.left + spRect.width * 0.5 : -9999;
    const spCy = spRect ? spRect.top + spRect.height * 0.5 : -9999;
    let tintColor: RGB | undefined;
    let tintWeight = 0;

    // Soft feathered gulal clouds with curl turbulence & gentle settling
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i]!;
      c.life++;
      if (c.life >= c.maxLife) {
        clouds.splice(i, 1);
        continue;
      }
      const curl = Math.sin(c.y * 0.015 + now * 0.001 + c.phase) * 0.035;
      c.vx = (c.vx + curl) * 0.968;
      c.vy = (c.vy + 0.012) * 0.968;
      c.x += c.vx;
      c.y += c.vy;
      c.r += c.grow;

      const prog = c.life / c.maxLife;
      const env = Math.sin(prog * Math.PI);
      const rgb = GULAL[c.colorIdx]!;
      const alpha = c.alpha * env * (dark ? 1.2 : 0.95);

      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      g.addColorStop(0, rgba(rgb, alpha));
      g.addColorStop(0.45, rgba(rgb, alpha * 0.56));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();

      if (spRect) {
        const d = Math.hypot(c.x - spCx, c.y - spCy);
        if (d < 95 + c.r * 0.45 && alpha > tintWeight) {
          tintWeight = alpha;
          tintColor = rgb;
        }
      }
    }

    // Crisp powdery micro-grains floating out of the plumes
    for (let i = grains.length - 1; i >= 0; i--) {
      const gr = grains[i]!;
      gr.life++;
      if (gr.life >= gr.maxLife) {
        grains.splice(i, 1);
        continue;
      }
      const swirl = Math.cos(gr.x * 0.02 + now * 0.002 + gr.phase) * 0.04;
      gr.vx = (gr.vx + swirl) * 0.955;
      gr.vy = gr.vy * 0.955 + 0.028;
      gr.x += gr.vx;
      gr.y += gr.vy;

      const t = 1 - gr.life / gr.maxLife;
      const rgb = GULAL[gr.colorIdx]!;
      ctx.fillStyle = rgba(rgb, Math.pow(t, 1.1) * (dark ? 0.85 : 0.72));
      ctx.beginPath();
      ctx.arc(gr.x, gr.y, gr.size * (0.55 + 0.45 * t), 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle pigment catch on the floor signpost when dust sweeps past
    if (signpostEl && tintColor) {
      const key = `${tintColor[0]},${tintColor[1]},${tintColor[2]}`;
      if (key !== lastTint) {
        lastTint = key;
        const board = signpostEl.querySelector<HTMLElement>(
          ".confetti-signpost-board",
        );
        if (board) {
          board.style.borderColor = `rgb(${key})`;
          board.style.boxShadow = `0 5px 16px -4px rgba(${key}, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.28)`;
        }
      }
    }
  };

  raf = requestAnimationFrame(tick);

  return () => {
    clearTimeout(t1);
    clearTimeout(t2);
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    const board = signpostEl?.querySelector<HTMLElement>(
      ".confetti-signpost-board",
    );
    if (board) {
      board.style.borderColor = "";
      board.style.boxShadow = "";
    }
    canvas.remove();
  };
}

export const holi: Theme = {
  id: "holi",
  name: "Holi",
  greeting: "Happy Holi!",
  when: "Feb–Mar (Lunar)",
  accent: "#ec4899",
  runsOn: schedule.holi,
  css: baseCss,
  start,
};
