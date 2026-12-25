import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface Diya {
  fracX: number;
  lit: boolean;
  flamePower: number;
  phase: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: RGB;
  trail: { x: number; y: number }[];
}

interface Anar {
  x: number;
  life: number;
  maxLife: number;
}

const SPARK_GOLD: readonly RGB[] = [
  [255, 245, 196],
  [251, 191, 36],
  [245, 158, 11],
  [234, 88, 12],
];

/**
 * Diwali — 9 sculpted terracotta diyas planted along the bottom floor edge
 * (leaving bottom-right open for the signpost), three lit on load. Moving the
 * mouse trails golden phuljhadi sparks and ignites unlit diyas into flickering
 * flames with warm candlelight halos. Clicking open lower space erupts a golden
 * anar fountain.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const diyas: Diya[] = [];
  for (let i = 0; i < 9; i++) {
    const fracX = 0.06 + (i / 8) * 0.7; // 0.06 .. 0.76 (clear of signpost)
    const lit = i === 1 || i === 4 || i === 7;
    diyas.push({
      fracX,
      lit,
      flamePower: lit ? 1 : 0,
      phase: i * 1.17 + Math.random() * 1.5,
    });
  }

  const sparks: Spark[] = [];
  const anars: Anar[] = [];

  const spawnSpark = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    ci?: number,
  ) => {
    if (sparks.length > 340) return;
    const color =
      SPARK_GOLD[ci ?? Math.floor(Math.random() * SPARK_GOLD.length)]!;
    sparks.push({ x, y, vx, vy, life: 0, maxLife, size, color, trail: [] });
  };

  const drawDiya = (
    c: CanvasRenderingContext2D,
    d: Diya,
    x: number,
    now: number,
    dark: boolean,
  ) => {
    const baseY = height - 4;
    const w = 18;
    const h = 11;
    const wickY = baseY - h - 1;

    // Warm candlelight radial halo beneath and behind lit diyas
    if (d.flamePower > 0.02) {
      const flicker =
        0.92 +
        0.08 * Math.sin(now * 0.014 + d.phase) +
        0.04 * Math.sin(now * 0.029 + d.phase * 1.9);
      const p = d.flamePower * flicker;
      const haloR = (dark ? 78 : 48) * p;
      c.save();
      if (dark) c.globalCompositeOperation = "lighter";
      const g = c.createRadialGradient(x, wickY - 8, 2, x, wickY - 4, haloR);
      g.addColorStop(0, rgba([255, 224, 130], (dark ? 0.34 : 0.24) * p));
      g.addColorStop(0.45, rgba([245, 158, 11], (dark ? 0.14 : 0.1) * p));
      g.addColorStop(1, rgba([245, 158, 11], 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, wickY - 4, haloR, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Subtle ground contact shadow
    c.fillStyle = dark ? "rgba(0,0,0,0.45)" : "rgba(68,26,12,0.18)";
    c.beginPath();
    c.ellipse(x, baseY + 1, w * 0.85, 3, 0, 0, Math.PI * 2);
    c.fill();

    // Sculpted terracotta clay bowl
    const clay = c.createLinearGradient(x - w, baseY - h, x + w, baseY);
    clay.addColorStop(0, dark ? "#c25a2b" : "#b85024");
    clay.addColorStop(0.48, dark ? "#9a3b18" : "#8c3515");
    clay.addColorStop(1, dark ? "#5c200b" : "#561e0b");
    c.fillStyle = clay;
    c.beginPath();
    c.moveTo(x - w, baseY - h);
    c.bezierCurveTo(
      x - w * 0.92,
      baseY + 1,
      x - w * 0.48,
      baseY + 2,
      x,
      baseY + 2,
    );
    c.bezierCurveTo(
      x + w * 0.48,
      baseY + 2,
      x + w * 0.92,
      baseY + 1,
      x + w,
      baseY - h,
    );
    c.closePath();
    c.fill();

    // Gold decorative rim highlight
    c.fillStyle = dark ? "#d97706" : "#a1431b";
    c.beginPath();
    c.ellipse(x, baseY - h, w, 4.2, 0, 0, Math.PI * 2);
    c.fill();

    // Oil surface pool
    c.fillStyle = dark ? "#2a1206" : "#3a1b0a";
    c.beginPath();
    c.ellipse(x, baseY - h, w * 0.82, 2.8, 0, 0, Math.PI * 2);
    c.fill();

    if (d.flamePower > 0.02) {
      c.fillStyle = rgba([251, 191, 36], 0.35 * d.flamePower);
      c.beginPath();
      c.ellipse(x, baseY - h, w * 0.56, 1.8, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Braided cotton wick
    c.strokeStyle = d.lit ? "#1c1917" : dark ? "#d6d3d1" : "#57534e";
    c.lineWidth = 2.1;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, baseY - h + 0.5);
    c.lineTo(x, wickY - 3);
    c.stroke();

    // Flickering layered teardrop flame
    if (d.flamePower > 0.02) {
      const sway =
        Math.sin(now * 0.011 + d.phase) * 2.1 +
        Math.sin(now * 0.025 + d.phase * 0.7) * 0.8;
      const fh = (19 + Math.sin(now * 0.018 + d.phase) * 2.6) * d.flamePower;
      const fw = 5.6 * d.flamePower;

      // Outer saffron-amber teardrop
      c.save();
      c.fillStyle = dark ? "#f59e0b" : "#ea580c";
      c.beginPath();
      c.moveTo(x, wickY - 2);
      c.bezierCurveTo(
        x - fw,
        wickY - fh * 0.36,
        x - fw * 0.5,
        wickY - fh * 0.78,
        x + sway,
        wickY - fh - 1,
      );
      c.bezierCurveTo(
        x + fw * 0.5,
        wickY - fh * 0.78,
        x + fw,
        wickY - fh * 0.36,
        x,
        wickY - 2,
      );
      c.fill();

      // Inner bright warm-gold core
      c.fillStyle = "#fef08a";
      c.beginPath();
      c.moveTo(x, wickY - 3);
      c.bezierCurveTo(
        x - fw * 0.54,
        wickY - fh * 0.3,
        x - fw * 0.25,
        wickY - fh * 0.58,
        x + sway * 0.55,
        wickY - fh * 0.72,
      );
      c.bezierCurveTo(
        x + fw * 0.25,
        wickY - fh * 0.58,
        x + fw * 0.54,
        wickY - fh * 0.3,
        x,
        wickY - 3,
      );
      c.fill();
      c.restore();
    } else if (!still) {
      // Subtle warm glint over unlit wick inviting a sparkler sweep
      const pulse = 0.25 + 0.25 * Math.sin(now * 0.004 + d.phase);
      c.fillStyle = rgba(dark ? [253, 224, 71] : [217, 119, 6], pulse);
      c.beginPath();
      c.arc(x, wickY - 4, 1.6, 0, Math.PI * 2);
      c.fill();
    }
  };

  const renderAll = (now: number) => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    for (const d of diyas) {
      drawDiya(ctx, d, d.fracX * width, now, dark);
    }

    // Golden phuljhadi & anar spark trails
    if (dark) ctx.globalCompositeOperation = "lighter";
    for (const s of sparks) {
      const t = 1 - s.life / s.maxLife;
      const alpha = Math.pow(t, 1.25) * (dark ? 0.96 : 0.85);
      const rgb = dark ? s.color : ([217, 108, 6] as RGB);

      if (s.trail.length > 1) {
        for (let j = 1; j < s.trail.length; j++) {
          const p0 = s.trail[j - 1]!;
          const p1 = s.trail[j]!;
          const seg = j / s.trail.length;
          ctx.strokeStyle = rgba(rgb, alpha * seg);
          ctx.lineWidth = s.size * seg * (0.45 + 0.55 * t);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = rgba(dark ? [255, 252, 224] : [180, 83, 9], alpha);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.72 * (0.45 + 0.55 * t), 0, Math.PI * 2);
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

  let lastMx: number | undefined;
  let lastMy: number | undefined;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (lastMx !== undefined && lastMy !== undefined) {
      const dist = Math.hypot(e.clientX - lastMx, e.clientY - lastMy);
      if (dist > 3) {
        const count = Math.min(4, Math.ceil(dist / 10));
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 0.7 + Math.random() * 1.9;
          spawnSpark(
            e.clientX + (Math.random() - 0.5) * 4,
            e.clientY + (Math.random() - 0.5) * 4,
            Math.cos(a) * spd,
            Math.sin(a) * spd - 0.5,
            18 + Math.random() * 16,
            1.6 + Math.random() * 0.8,
          );
        }
      }
    }
    lastMx = e.clientX;
    lastMy = e.clientY;

    // Ignite any unlit diya swept by the phuljhadi sparkler cursor
    const wickY = height - 16;
    for (const d of diyas) {
      if (d.lit) continue;
      const dx = d.fracX * width;
      if (Math.hypot(e.clientX - dx, e.clientY - wickY) < 46) {
        d.lit = true;
        for (let k = 0; k < 22; k++) {
          const a = -Math.PI * (0.1 + Math.random() * 0.8);
          const spd = 1.4 + Math.random() * 2.8;
          spawnSpark(
            dx,
            wickY - 4,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            26 + Math.random() * 20,
            1.9,
          );
        }
      }
    }
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    if (anars.length >= 3) anars.shift();
    anars.push({ x: e.clientX, life: 0, maxLife: 58 });
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    for (const d of diyas) {
      if (d.lit && d.flamePower < 1) {
        d.flamePower = Math.min(1, d.flamePower + 0.08);
      }
    }

    // Active anar golden flowerpot fountains erupting along bottom edge
    for (let i = anars.length - 1; i >= 0; i--) {
      const a = anars[i]!;
      a.life++;
      const t = 1 - a.life / a.maxLife;
      if (t <= 0) {
        anars.splice(i, 1);
        continue;
      }
      const perFrame = Math.ceil(3.5 * t);
      for (let k = 0; k < perFrame; k++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.52;
        const spd = (2.8 + Math.random() * 3.1) * (0.55 + 0.45 * t);
        spawnSpark(
          a.x + (Math.random() - 0.5) * 6,
          height - 6,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd,
          36 + Math.random() * 24,
          1.9 + Math.random() * 0.8,
        );
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 9) s.trail.shift();
      s.vx *= 0.968;
      s.vy = s.vy * 0.968 + 0.082;
      s.x += s.vx;
      s.y += s.vy;
      s.life++;
      if (s.life >= s.maxLife) sparks.splice(i, 1);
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

export const diwali: Theme = {
  id: "diwali",
  name: "Diwali",
  greeting: "Happy Diwali!",
  when: "Oct–Nov (Lunar)",
  accent: "#f59e0b",
  runsOn: schedule.diwali,
  css: baseCss,
  start,
};
