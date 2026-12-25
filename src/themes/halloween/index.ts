import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface MistPuff {
  x: number;
  y: number;
  baseY: number;
  r: number;
  vx: number;
  ox: number;
  oy: number;
  alpha: number;
  phase: number;
  hue: 0 | 1;
}

interface Bat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  flapSpeed: number;
  home: "left" | "right" | "bottom";
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
}

const LIGHT_MIST: readonly [RGB, RGB] = [
  [76, 62, 108], // dusk plum
  [92, 82, 118], // soft twilight slate
];

const DARK_MIST: readonly [RGB, RGB] = [
  [118, 96, 168], // moonlit lavender-slate
  [78, 86, 128], // midnight indigo
];

/**
 * Halloween — volumetric twilight floor mist along the bottom edge that parts
 * around the cursor, 7 boids silhouette bats with articulated flapping wings
 * swooping along the bottom band and outer margins, and sparse amber embers.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const buildMist = (): MistPuff[] => {
    const count = Math.max(18, Math.ceil(width / 72));
    const list: MistPuff[] = [];
    for (let i = 0; i < count; i++) {
      const baseY = height - (10 + Math.random() * 54);
      list.push({
        x: (i / count) * width + (Math.random() - 0.5) * 60,
        y: baseY,
        baseY,
        r: 72 + Math.random() * 68,
        vx: 0.16 + Math.random() * 0.24,
        ox: 0,
        oy: 0,
        alpha: 0.08 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        hue: i % 2 === 0 ? 0 : 1,
      });
    }
    return list;
  };

  let mist = buildMist();

  const bats: Bat[] = [
    {
      x: width * 0.06,
      y: height * 0.34,
      vx: 0.6,
      vy: 0.4,
      size: 13,
      phase: 0.2,
      flapSpeed: 0.22,
      home: "left",
    },
    {
      x: width * 0.09,
      y: height * 0.56,
      vx: -0.4,
      vy: -0.5,
      size: 11,
      phase: 1.5,
      flapSpeed: 0.25,
      home: "left",
    },
    {
      x: width * 0.91,
      y: height * 0.38,
      vx: -0.5,
      vy: 0.45,
      size: 13.5,
      phase: 2.3,
      flapSpeed: 0.21,
      home: "right",
    },
    {
      x: width * 0.94,
      y: height * 0.62,
      vx: 0.35,
      vy: -0.4,
      size: 10.5,
      phase: 3.1,
      flapSpeed: 0.27,
      home: "right",
    },
    {
      x: width * 0.22,
      y: height * 0.91,
      vx: 1.25,
      vy: -0.1,
      size: 12,
      phase: 4.0,
      flapSpeed: 0.24,
      home: "bottom",
    },
    {
      x: width * 0.5,
      y: height * 0.93,
      vx: -1.1,
      vy: 0.08,
      size: 11.5,
      phase: 4.8,
      flapSpeed: 0.23,
      home: "bottom",
    },
    {
      x: width * 0.74,
      y: height * 0.89,
      vx: -1.3,
      vy: -0.06,
      size: 12.5,
      phase: 5.7,
      flapSpeed: 0.22,
      home: "bottom",
    },
  ];

  const embers: Ember[] = [];
  const spawnEmber = () => {
    const left = Math.random() < 0.5;
    embers.push({
      x: left
        ? Math.random() * width * 0.14
        : width * (0.86 + Math.random() * 0.14),
      y: height - 8,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.35 + Math.random() * 0.45),
      size: 1.3 + Math.random() * 1.4,
      life: 0,
      maxLife: 160 + Math.random() * 120,
      phase: Math.random() * Math.PI * 2,
    });
  };
  for (let i = 0; i < 10; i++) {
    spawnEmber();
    const e = embers[embers.length - 1]!;
    e.y = height * (0.45 + Math.random() * 0.5);
    e.life = Math.random() * e.maxLife * 0.6;
  }

  const drawBat = (
    c: CanvasRenderingContext2D,
    b: Bat,
    now: number,
    dark: boolean,
  ) => {
    const wing = Math.sin(now * 0.015 * (b.flapSpeed / 0.22) + b.phase);
    const s = b.size;
    const tipY = -s * 0.95 * wing;
    const midY = -s * 0.45 * wing - s * 0.12;
    const angle =
      Math.max(-0.55, Math.min(0.55, b.vy * 0.18)) + (b.vx < 0 ? 0 : 0);

    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.vx < 0 ? -angle : angle);
    c.fillStyle = dark ? "rgba(34, 24, 48, 0.94)" : "rgba(36, 22, 46, 0.9)";
    c.strokeStyle = dark
      ? "rgba(251, 146, 60, 0.78)"
      : "rgba(249, 115, 22, 0.25)";
    c.lineWidth = dark ? 1.15 : 0.7;

    // Articulated scalloped bat wings + tiny pointed ears
    c.beginPath();
    c.moveTo(0, -s * 0.18);
    // Right ear & head
    c.lineTo(s * 0.18, -s * 0.42);
    c.lineTo(s * 0.26, -s * 0.16);
    // Right wing upper curve
    c.quadraticCurveTo(s * 0.85, midY - s * 0.35, s * 1.52, tipY);
    // Right wing scalloped trailing edge
    c.quadraticCurveTo(s * 1.08, tipY * 0.25 + s * 0.32, s * 0.9, s * 0.28);
    c.quadraticCurveTo(s * 0.62, s * 0.12, s * 0.42, s * 0.32);
    c.quadraticCurveTo(s * 0.2, s * 0.16, 0, s * 0.38);
    // Left wing scalloped trailing edge
    c.quadraticCurveTo(-s * 0.2, s * 0.16, -s * 0.42, s * 0.32);
    c.quadraticCurveTo(-s * 0.62, s * 0.12, -s * 0.9, s * 0.28);
    c.quadraticCurveTo(-s * 1.08, tipY * 0.25 + s * 0.32, -s * 1.52, tipY);
    // Left wing upper curve
    c.quadraticCurveTo(-s * 0.85, midY - s * 0.35, -s * 0.26, -s * 0.16);
    // Left ear
    c.lineTo(-s * 0.18, -s * 0.42);
    c.closePath();
    c.fill();
    c.stroke();

    c.restore();
  };

  const renderAll = (now: number) => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);

    // Volumetric layered floor mist along bottom 10–16% (no harsh edge)
    const mistPalette = dark ? DARK_MIST : LIGHT_MIST;
    for (const m of mist) {
      const rgb = mistPalette[m.hue];
      const g = ctx.createRadialGradient(
        m.x + m.ox,
        m.y + m.oy,
        m.r * 0.08,
        m.x + m.ox,
        m.y + m.oy,
        m.r,
      );
      g.addColorStop(0, rgba(rgb, m.alpha * (dark ? 1.65 : 1.05)));
      g.addColorStop(0.55, rgba(rgb, m.alpha * (dark ? 0.72 : 0.48)));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x + m.ox, m.y + m.oy, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparse warm amber embers rising along the outer margins
    for (const e of embers) {
      const prog = e.life / e.maxLife;
      const env = Math.sin(prog * Math.PI);
      const rgb: RGB = [249, 115, 22];
      const glowR = e.size * 4.5;
      const g = ctx.createRadialGradient(e.x, e.y, 0.2, e.x, e.y, glowR);
      g.addColorStop(0, rgba([253, 186, 116], env * (dark ? 0.7 : 0.5)));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rgba(dark ? [254, 215, 170] : [234, 88, 12], env * 0.9);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of bats) {
      drawBat(ctx, b, now, dark);
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
    mist = buildMist();
    if (still) renderAll(0);
  });

  if (still) {
    renderAll(0);
    return () => {
      stopResize();
      canvas.remove();
    };
  }

  let mx = -9999;
  let my = -9999;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX;
    my = e.clientY;
  };
  const onLeave = () => {
    mx = -9999;
    my = -9999;
  };

  addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    // Drift mist and smoothly part it around the mouse cursor
    for (const m of mist) {
      m.x += m.vx;
      if (m.x - m.r > width + 40) m.x = -m.r - 20;
      const sway = Math.sin(now * 0.0007 + m.phase) * 5;
      m.y = m.baseY + sway;

      const dx = m.x - mx;
      const dy = m.y - my;
      const dist = Math.hypot(dx, dy);
      if (dist < 160 && dist > 1) {
        const push = (1 - dist / 160) * 42;
        m.ox += ((dx / dist) * push - m.ox) * 0.1;
        m.oy += ((dy / dist) * push * 0.45 - m.oy) * 0.1;
      } else {
        m.ox *= 0.96;
        m.oy *= 0.96;
      }
    }

    // Update boids bats steering strictly within bottom band & outer margins
    for (let i = 0; i < bats.length; i++) {
      const b = bats[i]!;
      let sepX = 0;
      let sepY = 0;
      let aliX = 0;
      let aliY = 0;
      let count = 0;
      for (let j = 0; j < bats.length; j++) {
        if (i === j) continue;
        const other = bats[j]!;
        const dx = b.x - other.x;
        const dy = b.y - other.y;
        const d = Math.hypot(dx, dy);
        if (d < 85 && d > 0.5) {
          sepX += (dx / d) * (1 - d / 85) * 0.12;
          sepY += (dy / d) * (1 - d / 85) * 0.12;
          aliX += other.vx;
          aliY += other.vy;
          count++;
        }
      }
      if (count > 0) {
        b.vx += sepX + (aliX / count - b.vx) * 0.015;
        b.vy += sepY + (aliY / count - b.vy) * 0.015;
      }

      // Soft home zone keeps middle reading column unobstructed
      if (b.home === "left") {
        const minX = 18;
        const maxX = Math.max(90, width * 0.11);
        if (b.x < minX) b.vx += 0.08;
        if (b.x > maxX) b.vx -= 0.08;
        if (b.y < height * 0.18) b.vy += 0.05;
        if (b.y > height * 0.86) b.vy -= 0.05;
      } else if (b.home === "right") {
        const minX = Math.min(width - 90, width * 0.89);
        const maxX = width - 18;
        if (b.x < minX) b.vx += 0.08;
        if (b.x > maxX) b.vx -= 0.08;
        if (b.y < height * 0.18) b.vy += 0.05;
        if (b.y > height * 0.86) b.vy -= 0.05;
      } else {
        const minY = height * 0.86;
        const maxY = height - 24;
        if (b.y < minY) b.vy += 0.06;
        if (b.y > maxY) b.vy -= 0.08;
        if (Math.abs(b.vx) < 0.7) b.vx += b.vx >= 0 ? 0.03 : -0.03;
      }

      // Gentle cursor scatter
      const cdx = b.x - mx;
      const cdy = b.y - my;
      const cd = Math.hypot(cdx, cdy);
      if (cd < 130 && cd > 0.5) {
        const flee = (1 - cd / 130) * 0.25;
        b.vx += (cdx / cd) * flee;
        b.vy += (cdy / cd) * flee;
      }

      b.vy += Math.sin(now * 0.002 + b.phase) * 0.02;
      const spd = Math.hypot(b.vx, b.vy);
      const maxSpd = b.home === "bottom" ? 2.1 : 1.35;
      if (spd > maxSpd) {
        b.vx = (b.vx / spd) * maxSpd;
        b.vy = (b.vy / spd) * maxSpd;
      }
      b.x += b.vx;
      b.y += b.vy;

      if (b.home === "bottom") {
        if (b.x > width + 32) b.x = -28;
        if (b.x < -32) b.x = width + 28;
      }
    }

    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i]!;
      e.life++;
      if (e.life >= e.maxLife) {
        embers.splice(i, 1);
        continue;
      }
      e.x += e.vx + Math.sin(now * 0.0018 + e.phase) * 0.22;
      e.y += e.vy;
    }
    if (embers.length < 14 && Math.random() < 0.08) spawnEmber();

    renderAll(now);
  };

  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
    canvas.remove();
  };
}

export const halloween: Theme = {
  id: "halloween",
  name: "Halloween",
  greeting: "Happy Halloween!",
  when: "Oct 25 – Oct 31",
  accent: "#f97316",
  runsOn: schedule.halloween,
  css: baseCss,
  start,
};
