import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface Lantern {
  fx: number;
  w: number;
  h: number;
  cord: number;
  theta: number;
  omega: number;
  tasselTheta: number;
  tasselOmega: number;
  phase: number;
  glow: number;
}

interface GoldSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface MarginMote {
  side: 0 | 1;
  offsetFrac: number;
  yFrac: number;
  speed: number;
  size: number;
  phase: number;
}

// Tucked firmly into the very outer top corners so total drop stays <= 64px
// and never crosses the topbar wordmark or controls.
const LANTERN_SPECS = [
  { fx: 0.038, w: 30, h: 24, cord: 10 },
  { fx: 0.095, w: 23, h: 19, cord: 6 },
  { fx: 0.905, w: 23, h: 19, cord: 6 },
  { fx: 0.962, w: 30, h: 24, cord: 10 },
] as const;

/**
 * Lunar New Year — sculpted crimson silk lanterns hung in the outer top corners
 * with damped pendulum physics, lagging 3-strand silk tassels, warm candle
 * halos, and sparse gold-leaf motes drifting up the side margins.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const lanterns: Lantern[] = LANTERN_SPECS.map((s, i) => ({
    ...s,
    theta: (i % 2 === 0 ? -1 : 1) * 0.03,
    omega: 0,
    tasselTheta: 0,
    tasselOmega: 0,
    phase: i * 1.45,
    glow: 0,
  }));

  const sparks: GoldSpark[] = [];
  const motes: MarginMote[] = Array.from({ length: 18 }, (_, i) => ({
    side: (i % 2) as 0 | 1,
    offsetFrac: 0.02 + Math.random() * 0.11,
    yFrac: Math.random(),
    speed: 0.00028 + Math.random() * 0.00034,
    size: 1.5 + Math.random() * 2.1,
    phase: Math.random() * Math.PI * 2,
  }));

  const emitGoldSparks = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      if (sparks.length > 60) sparks.shift();
      sparks.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 0.4 + Math.random() * 1.4,
        life: 0,
        maxLife: 38 + Math.random() * 24,
        size: 1.2 + Math.random() * 1.5,
      });
    }
  };

  const drawLantern = (c: CanvasRenderingContext2D, l: Lantern, t: number) => {
    const dark = isDarkMode();
    const px = l.fx * width;
    const py = 0;
    const rx = l.w * 0.5;
    const ry = l.h * 0.5;
    const cy = l.cord + 3 + ry;

    // Warm inner glow halo (additive in dark mode)
    const pulse = 0.78 + 0.18 * Math.sin(t * 0.0028 + l.phase) + l.glow * 0.55;
    c.save();
    c.translate(px, py);
    c.rotate(l.theta);

    const haloR = l.w * (dark ? 1.55 : 0.95) + l.glow * 14;
    if (dark) c.globalCompositeOperation = "lighter";
    const halo = c.createRadialGradient(0, cy, 2, 0, cy, haloR);
    halo.addColorStop(
      0,
      `rgba(255, 198, 92, ${(pulse * (dark ? 0.36 : 0.18)).toFixed(3)})`,
    );
    halo.addColorStop(
      0.5,
      `rgba(220, 38, 38, ${(pulse * (dark ? 0.18 : 0.08)).toFixed(3)})`,
    );
    halo.addColorStop(1, "rgba(220, 38, 38, 0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(0, cy, haloR, 0, Math.PI * 2);
    c.fill();
    c.globalCompositeOperation = "source-over";

    // Hanging silk cord
    c.strokeStyle = dark ? "#eab308" : "#b45309";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -2);
    c.lineTo(0, l.cord + 2);
    c.stroke();

    // Ribbed crimson-to-vermilion silk lantern body
    const silk = c.createRadialGradient(
      -rx * 0.25,
      cy - ry * 0.15,
      2,
      0,
      cy,
      rx * 1.15,
    );
    silk.addColorStop(0, "#fb7185");
    silk.addColorStop(0.28, "#ef4444");
    silk.addColorStop(0.75, "#b91c1c");
    silk.addColorStop(1, "#7f1d1d");
    c.fillStyle = silk;
    c.beginPath();
    c.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();

    // Delicate warm inner candle luminance
    const core = c.createRadialGradient(0, cy, 1, 0, cy, rx * 0.7);
    core.addColorStop(
      0,
      `rgba(254, 240, 138, ${(0.52 * Math.min(1.2, pulse)).toFixed(3)})`,
    );
    core.addColorStop(1, "rgba(254, 240, 138, 0)");
    c.fillStyle = core;
    c.beginPath();
    c.ellipse(0, cy, rx * 0.7, ry * 0.72, 0, 0, Math.PI * 2);
    c.fill();

    // Curved vertical bamboo ribs
    c.strokeStyle = "rgba(234, 179, 8, 0.58)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(0, cy - ry + 1);
    c.lineTo(0, cy + ry - 1);
    c.stroke();
    for (const s of [-0.52, 0.52]) {
      c.beginPath();
      c.ellipse(
        0,
        cy,
        rx * Math.abs(s),
        ry - 0.8,
        0,
        -Math.PI * 0.5,
        Math.PI * 0.5,
        s < 0,
      );
      c.stroke();
    }

    // Gold top & bottom caps
    const capW = l.w * 0.44;
    c.fillStyle = "#eab308";
    c.fillRect(-capW * 0.5, l.cord, capW, 3.6);
    c.fillRect(-capW * 0.48, cy + ry - 1.8, capW * 0.96, 3.6);

    // Lagging 3-strand silk tassel hanging from bottom cap
    c.save();
    c.translate(0, cy + ry + 1.8);
    c.rotate(l.tasselTheta);
    const tasselLen = Math.round(l.h * 0.56);
    c.fillStyle = "#fde047";
    c.beginPath();
    c.arc(0, 1.5, 1.9, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = dark ? "#f87171" : "#dc2626";
    c.lineWidth = 1.45;
    c.lineCap = "round";
    for (const sx of [-2.4, 0, 2.4]) {
      c.beginPath();
      c.moveTo(0, 2.5);
      c.quadraticCurveTo(sx * 0.7, tasselLen * 0.55, sx, tasselLen);
      c.stroke();
    }
    c.restore();

    c.restore();
  };

  const renderAll = (t: number) => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    // Sparse golden gold-leaf motes drifting gently upward in outer 15% margins
    if (dark) ctx.globalCompositeOperation = "lighter";
    for (const m of motes) {
      const mx =
        m.side === 0
          ? width * m.offsetFrac + Math.sin(t * 0.001 + m.phase) * 10
          : width * (1 - m.offsetFrac) + Math.cos(t * 0.0011 + m.phase) * 10;
      const my = m.yFrac * height;
      const alpha =
        Math.sin(m.yFrac * Math.PI) *
        (0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.003 + m.phase)));
      const col = dark ? ([253, 224, 71] as const) : ([217, 119, 6] as const);
      ctx.fillStyle = rgba(col, alpha * (dark ? 0.8 : 0.65));
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    for (const l of lanterns) drawLantern(ctx, l, t);

    // Shaken gold-leaf sparks falling from nudged lanterns
    if (dark) ctx.globalCompositeOperation = "lighter";
    for (const s of sparks) {
      const fade = 1 - s.life / s.maxLife;
      const col = dark ? ([254, 240, 138] as const) : ([217, 119, 6] as const);
      ctx.fillStyle = rgba(col, fade * (dark ? 0.95 : 0.85));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * fade), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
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
  let lastSparkAt = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const vx = Math.max(-24, Math.min(24, e.clientX - lastMx));
    lastMx = e.clientX;
    if (e.clientY > 110) return;

    const now = performance.now();
    for (const l of lanterns) {
      const cx = l.fx * width;
      const cy = l.cord + l.h * 0.65;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 48) {
        l.omega += -vx * 0.0042 + (Math.random() - 0.5) * 0.015;
        l.tasselOmega += -vx * 0.008;
        l.glow = 1;
        if (now - lastSparkAt > 90) {
          lastSparkAt = now;
          emitGoldSparks(cx, l.cord + l.h + 12, 5);
        }
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    for (const m of motes) {
      m.yFrac -= m.speed;
      if (m.yFrac < -0.02) {
        m.yFrac = 1.02;
        m.offsetFrac = 0.02 + Math.random() * 0.11;
      }
    }

    for (const l of lanterns) {
      const breeze = Math.sin(now * 0.0012 + l.phase) * 0.04;
      const alpha = (breeze - l.theta) * 0.065;
      l.omega = (l.omega + alpha) * 0.945;
      l.theta = Math.max(-0.58, Math.min(0.58, l.theta + l.omega));

      // Tassel lags slightly behind lantern's angular motion
      const tasselTarget = -l.omega * 2.8;
      l.tasselOmega =
        (l.tasselOmega + (tasselTarget - l.tasselTheta) * 0.08) * 0.9;
      l.tasselTheta = Math.max(
        -0.75,
        Math.min(0.75, l.tasselTheta + l.tasselOmega),
      );
      l.glow = Math.max(0, l.glow - 0.025);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.life++;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      s.vx *= 0.97;
      s.vy = s.vy * 0.97 + 0.045;
      s.x += s.vx;
      s.y += s.vy;
    }

    renderAll(now);
  };

  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    canvas.remove();
  };
}

export const lunarNewYear: Theme = {
  id: "lunar-new-year",
  name: "Lunar New Year",
  greeting: "Happy Lunar New Year!",
  when: "Jan–Feb (Lunar)",
  accent: "#dc2626",
  runsOn: schedule.lunarNewYear,
  css: baseCss,
  start,
};
