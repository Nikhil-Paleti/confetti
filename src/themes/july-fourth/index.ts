import type { Theme } from "..";
import { schedule } from "../schedule";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { retrieverPicnicSvg } from "./artwork";
import css from "./july-fourth.css?raw";

type ShellKind = "star" | "ring" | "peony";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  colorIdx: number;
  kind: ShellKind;
  trail: { x: number; y: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  life: number;
  maxLife: number;
  color: RGB;
  lightColor: RGB;
  size: number;
  strobe: boolean;
  trail: { x: number; y: number }[];
}

interface Flash {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: RGB;
  lightColor: RGB;
  life: number;
  maxLife: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  size: number;
}

const LIGHT_COLORS: readonly RGB[] = [
  [210, 32, 48], // crimson red
  [29, 78, 216], // cobalt blue
  [100, 116, 139], // crisp silver-slate
  [217, 138, 12], // antique gold
];

const DARK_COLORS: readonly RGB[] = [
  [255, 86, 102], // vivid crimson
  [96, 165, 250], // electric sky blue
  [241, 245, 249], // starlight white-silver
  [254, 224, 102], // warm sparkler gold
];

const SPARKLER_DARK: readonly RGB[] = [
  [255, 250, 210],
  [253, 224, 71],
  [241, 245, 249],
];

const SPARKLER_LIGHT: readonly RGB[] = [
  [217, 119, 6],
  [234, 88, 12],
  [148, 163, 184],
];

const MAX_SPARKS = 380;

/**
 * Fourth of July — a happy golden retriever in a stars-and-stripes bandana
 * holding a sizzling sparkler beside a red picnic cooler and watermelon slice
 * on a summer grass verge, with drifting warm fireflies and crisp low
 * red, white, and blue star-shaped fireworks along the bottom band.
 */
function start(): () => void {
  const layer = createLayer("confetti-jf");

  const grass = document.createElement("div");
  grass.className = "confetti-jf-grass";

  const scene = document.createElement("div");
  scene.className = "confetti-jf-scene";
  scene.innerHTML = retrieverPicnicSvg;

  const handle = createCanvas("confetti-jf-canvas");
  const { canvas, ctx } = handle;

  layer.append(grass, scene, canvas);
  document.body.append(layer);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const timers = new Set<ReturnType<typeof setTimeout>>();
  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const bugs: Firefly[] = [];
  const bugCount = width <= 560 ? 9 : 16;
  for (let i = 0; i < bugCount; i++) {
    bugs.push({
      x: Math.random() * width,
      y: height - (18 + Math.random() * 92),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0018 + Math.random() * 0.0016,
      size: 1.5 + Math.random() * 1.1,
    });
  }

  const sparklerTip = () => {
    const r = scene.getBoundingClientRect();
    if (r.width > 0) {
      return {
        x: r.left + r.width * (94 / 184),
        y: r.top + r.height * (41 / 108),
      };
    }
    return { x: 108, y: height - 66 };
  };

  const drawStatic = () => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);

    const tip = sparklerTip();
    const gTip = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 24);
    gTip.addColorStop(0, rgba([254, 240, 138], 0.5));
    gTip.addColorStop(1, rgba([245, 158, 11], 0));
    ctx.fillStyle = gTip;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 24, 0, Math.PI * 2);
    ctx.fill();

    // Two quiet low red/white/blue starbursts
    const spots = [
      [width * 0.44, height * 0.85, 0],
      [width * 0.74, height * 0.84, 1],
    ] as const;
    for (const [sx, sy, ci] of spots) {
      const rgb = (dark ? DARK_COLORS : LIGHT_COLORS)[ci]!;
      ctx.strokeStyle = rgba(rgb, 0.72);
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let k = 0; k < 15; k++) {
        const a = (Math.PI * 2 * k) / 15;
        const len = k % 3 === 0 ? 24 : 15;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 5, sy + Math.sin(a) * 5);
        ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len);
        ctx.stroke();
      }
    }

    for (const b of bugs) {
      const rad = b.size * 5;
      const g = ctx.createRadialGradient(b.x, b.y, 0.5, b.x, b.y, rad);
      const glow: RGB = dark ? [255, 232, 118] : [217, 148, 12];
      g.addColorStop(0, rgba(glow, dark ? 0.6 : 0.42));
      g.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (still) {
    drawStatic();
    const stopResize = handle.onResize(() => {
      const next = handle.getSize();
      width = next.width;
      height = next.height;
      drawStatic();
    });
    return () => {
      stopResize();
      layer.remove();
    };
  }

  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];
  const flashes: Flash[] = [];
  const kinds: readonly ShellKind[] = ["star", "ring", "peony"];
  let kindIdx = 0;

  const spawnSpark = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: RGB,
    lightColor: RGB,
    gravity = 0.032,
    drag = 0.96,
    strobe = false,
  ) => {
    if (sparks.length >= MAX_SPARKS) return;
    sparks.push({
      x,
      y,
      vx,
      vy,
      drag,
      gravity,
      life: 0,
      maxLife,
      color,
      lightColor,
      size,
      strobe,
      trail: [],
    });
  };

  const burstSparkler = (count: number) => {
    const tip = sparklerTip();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 2.3;
      const ci = i % SPARKLER_DARK.length;
      spawnSpark(
        tip.x,
        tip.y,
        Math.cos(a) * spd,
        Math.sin(a) * spd - 0.2,
        16 + Math.random() * 14,
        1.55,
        SPARKLER_DARK[ci]!,
        SPARKLER_LIGHT[ci]!,
        0.045,
        0.92,
        true,
      );
    }
  };

  const launch = (targetX?: number, targetY?: number) => {
    if (rockets.length >= 4) return;
    const mobile = width <= 560;
    const minX = mobile ? width * 0.34 : width * 0.24;
    const maxX = mobile ? width * 0.88 : width * 0.82;
    const tx = targetX ?? minX + Math.random() * (maxX - minX);
    // Keep bursts strictly in the bottom horizon band so page content stays clean.
    const ty =
      targetY ??
      (mobile
        ? height * (0.76 + Math.random() * 0.12)
        : height * (0.72 + Math.random() * 0.15));
    const startX = tx + (Math.random() - 0.5) * 28;
    const startY = height - 6;
    const frames = Math.max(14, Math.min(24, Math.round((startY - ty) / 7)));
    const g = 0.075;
    rockets.push({
      x: startX,
      y: startY,
      vx: (tx - startX) / frames,
      vy: (ty - startY) / frames - 0.5 * g * frames,
      targetY: ty,
      colorIdx: kindIdx % LIGHT_COLORS.length,
      kind: kinds[kindIdx++ % kinds.length]!,
      trail: [],
    });
  };

  const detonate = (r: Rocket) => {
    const mobile = width <= 560;
    const scale = mobile ? 0.78 : 1;
    const cD = DARK_COLORS[r.colorIdx % DARK_COLORS.length]!;
    const cL = LIGHT_COLORS[r.colorIdx % LIGHT_COLORS.length]!;
    const altIdx = (r.colorIdx + 1) % DARK_COLORS.length;
    const altD = DARK_COLORS[altIdx]!;
    const altL = LIGHT_COLORS[altIdx]!;
    const whiteD = DARK_COLORS[2]!;
    const whiteL = LIGHT_COLORS[2]!;

    flashes.push({
      x: r.x,
      y: r.y,
      r: 4,
      maxR: (r.kind === "star" ? 54 : 46) * scale,
      color: cD,
      lightColor: cL,
      life: 0,
      maxLife: 15,
    });

    if (r.kind === "star") {
      // Crisp 5-point patriotic star outline + inner silver twinkle ring
      const points = 5;
      const samples = 35;
      const outerR = 2.45 * scale;
      const innerR = 1.05 * scale;
      for (let i = 0; i < samples; i++) {
        const seg = (i / samples) * points * 2;
        const idx = Math.floor(seg);
        const frac = seg - idx;
        const a0 = (idx * Math.PI) / points - Math.PI * 0.5;
        const a1 = ((idx + 1) * Math.PI) / points - Math.PI * 0.5;
        const r0 = idx % 2 === 0 ? outerR : innerR;
        const r1 = idx % 2 === 0 ? innerR : outerR;
        const vx = Math.cos(a0) * r0 * (1 - frac) + Math.cos(a1) * r1 * frac;
        const vy = Math.sin(a0) * r0 * (1 - frac) + Math.sin(a1) * r1 * frac;
        const useAlt = idx % 2 === 1;
        spawnSpark(
          r.x,
          r.y,
          vx,
          vy,
          44 + Math.random() * 14,
          1.95,
          useAlt ? whiteD : cD,
          useAlt ? whiteL : cL,
          0.024,
          0.958,
          true,
        );
      }
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const spd = 0.72 * scale;
        spawnSpark(
          r.x,
          r.y,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          32 + Math.random() * 10,
          1.45,
          altD,
          altL,
          0.02,
          0.955,
        );
      }
    } else if (r.kind === "ring") {
      // Red, white & blue concentric festive rings
      for (let i = 0; i < 26; i++) {
        const a = (Math.PI * 2 * i) / 26;
        const spd = (1.95 + (Math.random() - 0.5) * 0.14) * scale;
        spawnSpark(
          r.x,
          r.y,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          44 + Math.random() * 12,
          1.9,
          cD,
          cL,
          0.028,
          0.96,
          true,
        );
      }
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14;
        const spd = 1.05 * scale;
        spawnSpark(
          r.x,
          r.y,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          36 + Math.random() * 10,
          1.55,
          whiteD,
          whiteL,
          0.024,
          0.955,
        );
      }
    } else {
      // Tri-color patriotic peony burst
      const count = 38;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const spd = (1.1 + Math.random() * 1.45) * scale;
        const ci = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
        spawnSpark(
          r.x,
          r.y,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          42 + Math.random() * 18,
          1.75,
          DARK_COLORS[ci]!,
          LIGHT_COLORS[ci]!,
          0.034,
          0.962,
          i % 4 === 0,
        );
      }
    }
  };

  let cheerTimer: ReturnType<typeof setTimeout> | undefined;
  const triggerCheer = (alsoLaunch: boolean) => {
    if (cheerTimer !== undefined) return;
    scene.classList.add("cheer");
    burstSparkler(18);
    if (alsoLaunch) launch();
    cheerTimer = scheduleTimer(() => {
      cheerTimer = undefined;
      scene.classList.remove("cheer");
    }, 640);
  };

  const hitScene = (x: number, y: number): boolean => {
    const r = scene.getBoundingClientRect();
    return (
      r.width > 0 &&
      x >= r.left - 8 &&
      x <= r.right + 8 &&
      y >= r.top - 8 &&
      y <= r.bottom + 8
    );
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (e.clientY > height - 135 && hitScene(e.clientX, e.clientY)) {
      triggerCheer(false);
    }
    for (const b of bugs) {
      const dx = b.x - e.clientX;
      const dy = b.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 105 && dist > 0.5) {
        const push = (1 - dist / 105) * 0.42;
        b.vx += (dx / dist) * push;
        b.vy += (dy / dist) * push;
      }
    }
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    if (hitScene(e.clientX, e.clientY)) {
      triggerCheer(true);
      return;
    }
    launch(
      e.clientX,
      Math.max(height * 0.72, Math.min(e.clientY, height * 0.9)),
    );
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
  });

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  // Graceful opening star salvo
  scheduleTimer(() => launch(width * 0.72, height * 0.82), 260);
  scheduleTimer(() => launch(width * 0.44, height * 0.85), 900);

  let raf = 0;
  let lastFrame = 0;
  let autoElapsed = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !ctx) {
      lastFrame = now;
      return;
    }

    const dtMs = lastFrame ? Math.min(40, now - lastFrame) : 16.67;
    lastFrame = now;
    const step = dtMs / 16.67;

    autoElapsed += dtMs;
    if (autoElapsed >= 2500) {
      autoElapsed = 0;
      launch();
    }

    // Continuous delicate sizzling sparks from the golden retriever's sparkler
    if (Math.random() < 0.72) {
      const tip = sparklerTip();
      const a = Math.random() * Math.PI * 2;
      const spd = 0.45 + Math.random() * 1.45;
      const ci = Math.floor(Math.random() * SPARKLER_DARK.length);
      spawnSpark(
        tip.x,
        tip.y,
        Math.cos(a) * spd,
        Math.sin(a) * spd - 0.15,
        10 + Math.random() * 10,
        1.25,
        SPARKLER_DARK[ci]!,
        SPARKLER_LIGHT[ci]!,
        0.04,
        0.91,
      );
    }

    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    if (dark) ctx.globalCompositeOperation = "lighter";

    // Soft detonation bloom flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]!;
      f.life += step;
      if (f.life >= f.maxLife) {
        flashes.splice(i, 1);
        continue;
      }
      const t = 1 - f.life / f.maxLife;
      const rad = f.r + (f.maxR - f.r) * (1 - t);
      const col = dark ? f.color : f.lightColor;
      const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, rad);
      g.addColorStop(0, rgba(col, t * (dark ? 0.52 : 0.26)));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising patriotic rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx * step;
      r.y += r.vy * step;
      r.vy += 0.075 * step;

      const col = (dark ? DARK_COLORS : LIGHT_COLORS)[
        r.colorIdx % DARK_COLORS.length
      ]!;
      for (let j = 1; j < r.trail.length; j++) {
        const p0 = r.trail[j - 1]!;
        const p1 = r.trail[j]!;
        const frac = j / r.trail.length;
        ctx.strokeStyle = rgba(col, frac * (dark ? 0.85 : 0.65));
        ctx.lineWidth = frac * 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.fillStyle = dark ? "rgba(255,253,242,0.96)" : rgba(col, 0.95);
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
      ctx.fill();

      if (r.vy >= -0.15 || r.y <= r.targetY) {
        detonate(r);
        rockets.splice(i, 1);
      }
    }

    // Sparks with tapered trails
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 9) s.trail.shift();
      s.vx *= Math.pow(s.drag, step);
      s.vy = s.vy * Math.pow(s.drag, step) + s.gravity * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.life += step;

      const t = 1 - s.life / s.maxLife;
      if (t <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      const col = dark ? s.color : s.lightColor;
      const flicker =
        s.strobe && t < 0.45 ? (Math.sin(s.life * 2.2) > 0 ? 1 : 0.16) : 1;
      const alpha = Math.pow(t, 1.25) * (dark ? 0.96 : 0.88) * flicker;

      if (s.trail.length > 1) {
        for (let j = 1; j < s.trail.length; j++) {
          const p0 = s.trail[j - 1]!;
          const p1 = s.trail[j]!;
          const seg = j / s.trail.length;
          ctx.strokeStyle = rgba(col, alpha * seg);
          ctx.lineWidth = s.size * seg * (0.48 + 0.52 * t);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = dark
        ? rgba([255, 253, 240], alpha)
        : rgba(col, Math.min(1, alpha * 1.1));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.66 * (0.45 + 0.55 * t), 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm summer fireflies drifting lazily in the lower band
    for (const b of bugs) {
      b.vx += Math.sin(now * 0.0009 + b.phase) * 0.012 * step;
      b.vy += Math.cos(now * 0.0011 + b.phase * 1.3) * 0.008 * step;
      b.vx *= Math.pow(0.975, step);
      b.vy *= Math.pow(0.975, step);
      b.x += b.vx * step;
      b.y += b.vy * step;

      const minY = height - 118;
      const maxY = height - 16;
      if (b.y < minY) b.vy += (minY - b.y) * 0.008 * step;
      if (b.y > maxY) b.vy -= (b.y - maxY) * 0.012 * step;
      if (b.x < -12) b.x = width + 12;
      else if (b.x > width + 12) b.x = -12;

      const pulse =
        0.25 +
        0.75 * Math.pow(0.5 + 0.5 * Math.sin(now * b.speed + b.phase), 2);
      const haloR = b.size * (dark ? 7.5 : 5);
      const glow: RGB = dark ? [255, 232, 118] : [217, 148, 12];
      const g = ctx.createRadialGradient(b.x, b.y, 0.2, b.x, b.y, haloR);
      g.addColorStop(0, rgba(glow, pulse * (dark ? 0.62 : 0.42)));
      g.addColorStop(1, rgba(glow, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dark
        ? rgba([255, 251, 214], pulse * 0.95)
        : rgba([180, 108, 6], pulse * 0.78);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * (0.7 + 0.3 * pulse), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    for (const id of timers) clearTimeout(id);
    timers.clear();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    layer.remove();
  };
}

export const julyFourth: Theme = {
  id: "july-fourth",
  name: "Fourth of July",
  greeting: "Happy 4th of July!",
  when: "Jul 4",
  accent: "#2563eb",
  runsOn: schedule.julyFourth,
  css,
  start,
};
