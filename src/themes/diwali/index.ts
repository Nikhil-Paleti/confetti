import type { Theme } from "..";
import { schedule } from "../schedule";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { crackerCornerSvg, diyaSvg, ladiSvg } from "./artwork";
import css from "./diwali.css?raw";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: RGB;
  lightColor: RGB;
  gravity: number;
  drag: number;
  bounce: boolean;
  strobe: boolean;
  crackle: boolean;
  trail: { x: number; y: number }[];
}

interface Anar {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  mobile: boolean;
}

interface Chakri {
  x: number;
  y: number;
  vx: number;
  angle: number;
  life: number;
  maxLife: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  gravity: number;
  colorIdx: number;
  trail: { x: number; y: number }[];
}

interface LadiRun {
  startX: number;
  span: number;
  y: number;
  nextIdx: number;
  total: number;
  elapsed: number;
  nextDelay: number;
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

interface Shred {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  color: string;
  life: number;
  maxLife: number;
}

const GOLD_DARK: readonly RGB[] = [
  [255, 246, 200],
  [253, 224, 71],
  [245, 158, 11],
  [234, 88, 12],
];

const GOLD_LIGHT: readonly RGB[] = [
  [217, 119, 6],
  [180, 83, 9],
  [234, 88, 12],
  [194, 65, 12],
];

const CHAKRI_DARK: readonly RGB[] = [
  [253, 224, 71],
  [16, 185, 129],
  [236, 72, 153],
  [251, 146, 60],
];

const CHAKRI_LIGHT: readonly RGB[] = [
  [217, 119, 6],
  [5, 150, 105],
  [219, 39, 119],
  [234, 88, 12],
];

const ROCKET_DARK: readonly RGB[] = [
  [253, 224, 71],
  [244, 63, 94],
  [52, 211, 153],
  [192, 132, 252],
  [251, 146, 60],
];

const ROCKET_LIGHT: readonly RGB[] = [
  [217, 119, 6],
  [225, 29, 72],
  [5, 150, 105],
  [124, 58, 237],
  [234, 88, 12],
];

const MAX_SPARKS = 420;

/**
 * Diwali — Festival of Lights & Firecrackers along the bottom veranda edge:
 * a handcrafted Cracker Corner (emerald glass bottle + rocket, foil-wrapped
 * Anar cone, ornate coiled Chakri, mango leaves & marigolds), a braided Mirchi
 * Ladi garland, ornate lotus-rimmed terracotta diyas, and calibrated 60fps
 * pyrotechnics staying strictly in the lower band.
 */
function start(): () => void {
  const layer = createLayer("confetti-diwali");

  const ledge = document.createElement("div");
  ledge.className = "confetti-diwali-ledge";

  const corner = document.createElement("div");
  corner.className = "confetti-diwali-corner";
  corner.innerHTML = crackerCornerSvg;

  const ladi = document.createElement("div");
  ladi.className = "confetti-diwali-ladi";
  ladi.innerHTML = ladiSvg;

  const diyasWrap = document.createElement("div");
  diyasWrap.className = "confetti-diwali-diyas";
  const diyaEls: HTMLElement[] = [];
  for (let i = 0; i < 4; i++) {
    const d = document.createElement("span");
    d.className = "confetti-diwali-diya";
    d.innerHTML = diyaSvg;
    diyasWrap.append(d);
    diyaEls.push(d);
  }

  const handle = createCanvas("confetti-diwali-canvas");
  const { canvas, ctx } = handle;

  layer.append(ledge, corner, ladi, diyasWrap, canvas);
  document.body.append(layer);

  const bottleRocket = corner.querySelector<SVGGElement>(
    ".diwali-bottle-rocket",
  );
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

  const drawDiyaHalos = (c: CanvasRenderingContext2D, now: number) => {
    const dark = isDarkMode();
    c.save();
    if (dark) c.globalCompositeOperation = "lighter";
    for (let i = 0; i < diyaEls.length; i++) {
      const r = diyaEls[i]!.getBoundingClientRect();
      if (r.width === 0) continue;
      const hx = r.left + r.width * 0.5;
      const hy = r.top + r.height * 0.3;
      const pulse = 0.92 + 0.08 * Math.sin(now * 0.008 + i * 1.4);
      const rad = (dark ? 62 : 34) * pulse;
      const g = c.createRadialGradient(hx, hy, 1, hx, hy, rad);
      g.addColorStop(0, rgba([255, 224, 130], (dark ? 0.32 : 0.2) * pulse));
      g.addColorStop(0.5, rgba([245, 158, 11], (dark ? 0.13 : 0.08) * pulse));
      g.addColorStop(1, rgba([245, 158, 11], 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(hx, hy, rad, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  };

  const renderStatic = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    drawDiyaHalos(ctx, 0);
    const cr = corner.getBoundingClientRect();
    if (cr.width > 0) {
      const ax = cr.left + cr.width * (75 / 156);
      const ay = cr.top + cr.height * (35.5 / 104);
      const g = ctx.createRadialGradient(ax, ay, 1, ax, ay, 24);
      g.addColorStop(0, rgba([254, 240, 138], 0.55));
      g.addColorStop(1, rgba([245, 158, 11], 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ax, ay, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (still) {
    renderStatic();
    const stopResize = handle.onResize(() => {
      const next = handle.getSize();
      width = next.width;
      height = next.height;
      renderStatic();
    });
    return () => {
      stopResize();
      layer.remove();
    };
  }

  const sparks: Spark[] = [];
  const anars: Anar[] = [];
  const chakris: Chakri[] = [];
  const rockets: Rocket[] = [];
  const ladis: LadiRun[] = [];
  const flashes: Flash[] = [];
  const shreds: Shred[] = [];

  const spawnSpark = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: RGB,
    lightColor: RGB,
    gravity = 0.082,
    drag = 0.968,
    bounce = false,
    strobe = false,
    crackle = false,
  ) => {
    if (sparks.length >= MAX_SPARKS) return;
    sparks.push({
      x,
      y,
      vx,
      vy,
      life: 0,
      maxLife,
      size,
      color,
      lightColor,
      gravity,
      drag,
      bounce,
      strobe,
      crackle,
      trail: [],
    });
  };

  const fireAnar = (xOverride?: number) => {
    const cr = corner.getBoundingClientRect();
    const mobile = width <= 560;
    const x =
      xOverride ?? (cr.width > 0 ? cr.left + cr.width * (75 / 156) : 78);
    const y =
      xOverride !== undefined
        ? height - (mobile ? 18 : 26)
        : cr.width > 0
          ? cr.top + cr.height * (35.5 / 104)
          : height - 56;
    if (anars.length >= 2) anars.shift();
    anars.push({ x, y, life: 0, maxLife: 92, mobile });
  };

  const fireChakri = (xOverride?: number) => {
    const cr = corner.getBoundingClientRect();
    const startX =
      xOverride ?? (cr.width > 0 ? cr.left + cr.width * (125 / 156) : 124);
    const minX = 28;
    const maxX = Math.max(minX + 40, width - (width <= 560 ? 150 : 210));
    const dir = startX > (minX + maxX) * 0.56 ? -1 : 1;
    if (chakris.length >= 2) chakris.shift();
    chakris.push({
      x: Math.max(minX, Math.min(maxX, startX)),
      y: height - 9,
      vx: dir * (1.75 + Math.random() * 1.15),
      angle: 0,
      life: 0,
      maxLife: 132,
    });
  };

  let rocketReloadTimer: ReturnType<typeof setTimeout> | undefined;
  let ladiShudderTimer: ReturnType<typeof setTimeout> | undefined;

  const fireLadi = (xOverride?: number) => {
    const lr = ladi.getBoundingClientRect();
    const useProp = xOverride === undefined && lr.width > 0;
    const startX = useProp
      ? lr.left + lr.width * 0.12
      : Math.max(36, Math.min(width - 170, (xOverride ?? width * 0.32) - 52));
    const span = useProp ? lr.width * 0.8 : Math.min(132, width * 0.28);
    if (ladis.length >= 2) ladis.shift();
    ladis.push({
      startX,
      span,
      y: height - (width <= 560 ? 7 : 10),
      nextIdx: 0,
      total: 10,
      elapsed: 0,
      nextDelay: 0,
    });
    if (useProp) {
      ladi.classList.remove("popping");
      void ladi.offsetWidth;
      ladi.classList.add("popping");
      if (ladiShudderTimer !== undefined) {
        clearTimeout(ladiShudderTimer);
        timers.delete(ladiShudderTimer);
      }
      ladiShudderTimer = scheduleTimer(() => {
        ladiShudderTimer = undefined;
        ladi.classList.remove("popping");
      }, 620);
    }
  };

  const fireRocket = (xOverride?: number) => {
    if (rockets.length >= 2) return;
    const cr = corner.getBoundingClientRect();
    const mobile = width <= 560;
    const startX =
      xOverride ?? (cr.width > 0 ? cr.left + cr.width * (29 / 156) : 34);
    const startY =
      xOverride !== undefined
        ? height - 14
        : cr.width > 0
          ? cr.top + cr.height * (24 / 104)
          : height - 68;

    if (xOverride === undefined && bottleRocket) {
      bottleRocket.classList.add("launched");
      if (rocketReloadTimer !== undefined) {
        clearTimeout(rocketReloadTimer);
        timers.delete(rocketReloadTimer);
      }
      rocketReloadTimer = scheduleTimer(() => {
        rocketReloadTimer = undefined;
        bottleRocket.classList.remove("launched");
      }, 1600);
    }

    const tx =
      xOverride !== undefined
        ? Math.max(48, Math.min(width - 48, xOverride))
        : Math.max(
            90,
            Math.min(
              width - (mobile ? 64 : 180),
              width * (0.28 + Math.random() * 0.44),
            ),
          );
    // Keep rocket bursts strictly in the lower band so headlines stay calm.
    const ty = mobile
      ? height * (0.68 + Math.random() * 0.12)
      : height * (0.64 + Math.random() * 0.14);
    const frames = mobile ? 26 : 32;
    const gravity = 0.055;
    rockets.push({
      x: startX,
      y: startY,
      vx: (tx - startX) / frames,
      vy: (ty - startY) / frames - 0.5 * gravity * frames,
      targetY: ty,
      gravity,
      colorIdx: Math.floor(Math.random() * ROCKET_DARK.length),
      trail: [],
    });
  };

  const flareDiya = (el: HTMLElement) => {
    el.classList.remove("flare");
    void el.offsetWidth;
    el.classList.add("flare");
    const r = el.getBoundingClientRect();
    if (r.width > 0) {
      const x = r.left + r.width * 0.5;
      const y = r.top + r.height * 0.28;
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (0.18 + Math.random() * 0.64);
        const spd = 0.8 + Math.random() * 1.9;
        spawnSpark(
          x,
          y,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          24 + Math.random() * 16,
          1.7,
          GOLD_DARK[i % GOLD_DARK.length]!,
          GOLD_LIGHT[i % GOLD_LIGHT.length]!,
          0.045,
          0.95,
          false,
          true,
        );
      }
    }
    scheduleTimer(() => el.classList.remove("flare"), 460);
  };

  let cycleIdx = 0;
  const sequence = [fireAnar, fireChakri, fireLadi, fireRocket] as const;
  const fireNext = (xOverride?: number) => {
    sequence[cycleIdx++ % sequence.length]!(xOverride);
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
  });

  // Cooldown map for gentle hover triggers so brushing feels alive without spam.
  const cooldowns = new Map<string, number>();
  const canTrigger = (key: string, gapMs = 1400): boolean => {
    const now = performance.now();
    const last = cooldowns.get(key) ?? 0;
    if (now - last < gapMs) return false;
    cooldowns.set(key, now);
    return true;
  };

  const hit = (r: DOMRect, x: number, y: number, pad: number) =>
    r.width > 0 &&
    x >= r.left - pad &&
    x <= r.right + pad &&
    y >= r.top - pad &&
    y <= r.bottom + pad;

  const tryHitProps = (x: number, y: number, isClick: boolean): boolean => {
    if (y < height - 125) return false;

    const cr = corner.getBoundingClientRect();
    if (hit(cr, x, y, 8)) {
      const relX = (x - cr.left) / cr.width;
      if (relX < 0.34) {
        if (isClick || canTrigger("rocket", 1800)) fireRocket();
      } else if (relX < 0.66) {
        if (isClick || canTrigger("anar", 1600)) fireAnar();
      } else if (isClick || canTrigger("chakri", 1800)) {
        fireChakri();
      }
      return true;
    }

    const lr = ladi.getBoundingClientRect();
    if (hit(lr, x, y, 10)) {
      if (isClick || canTrigger("ladi", 1800)) fireLadi();
      return true;
    }

    for (let i = 0; i < diyaEls.length; i++) {
      const el = diyaEls[i]!;
      const dr = el.getBoundingClientRect();
      if (hit(dr, x, y, 8)) {
        if (isClick || canTrigger(`diya-${i}`, 950)) flareDiya(el);
        return true;
      }
    }
    return false;
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    tryHitProps(e.clientX, e.clientY, false);
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    if (!tryHitProps(e.clientX, e.clientY, true)) {
      fireNext(e.clientX);
    }
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  // Warm opening Anar fountain right after mount.
  scheduleTimer(() => fireAnar(), 350);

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
    if (autoElapsed >= 3200) {
      autoElapsed = 0;
      fireNext();
    }

    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    drawDiyaHalos(ctx, now);

    // Anar golden flowerpot fountains
    for (let i = anars.length - 1; i >= 0; i--) {
      const a = anars[i]!;
      a.life += step;
      const t = 1 - a.life / a.maxLife;
      if (t <= 0) {
        anars.splice(i, 1);
        continue;
      }

      // Soft warm glow halo at cone neck
      const haloR = (a.mobile ? 28 : 42) * (0.45 + 0.55 * t);
      ctx.save();
      if (dark) ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(a.x, a.y - 4, 2, a.x, a.y - 4, haloR);
      g.addColorStop(0, rgba([255, 236, 179], (dark ? 0.5 : 0.3) * t));
      g.addColorStop(1, rgba([245, 158, 11], 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(a.x, a.y - 4, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const count = Math.ceil((a.mobile ? 3.2 : 4.4) * t);
      for (let k = 0; k < count; k++) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.5;
        const power = a.mobile
          ? 2.6 + Math.random() * 2.2
          : 3.4 + Math.random() * 2.7;
        const spd = power * (0.42 + 0.58 * t);
        const ci = k % GOLD_DARK.length;
        spawnSpark(
          a.x + (Math.random() - 0.5) * 4,
          a.y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          28 + Math.random() * 22,
          1.6 + Math.random() * 0.85,
          GOLD_DARK[ci]!,
          GOLD_LIGHT[ci]!,
          a.mobile ? 0.088 : 0.095,
          0.972,
          true,
          false,
          Math.random() < 0.06,
        );
      }
    }

    // Spinning Chakri ground pinwheels
    for (let i = chakris.length - 1; i >= 0; i--) {
      const ch = chakris[i]!;
      ch.life += step;
      const t = 1 - ch.life / ch.maxLife;
      if (t <= 0) {
        chakris.splice(i, 1);
        continue;
      }

      const maxX = Math.max(80, width - (width <= 560 ? 148 : 206));
      ch.x += ch.vx * (0.45 + 0.55 * t) * step;
      if (ch.x < 24 || ch.x > maxX) ch.vx *= -1;
      ch.angle += 0.58 * step;

      for (let k = 0; k < 4; k++) {
        const ang = ch.angle + k * (Math.PI * 0.5);
        const spd = 2 + Math.random() * 1.45;
        const ci = (k + Math.floor(ch.life / 4)) % CHAKRI_DARK.length;
        spawnSpark(
          ch.x + Math.cos(ang) * 4,
          ch.y + Math.sin(ang) * 1.8,
          Math.cos(ang) * spd + ch.vx * 0.25,
          Math.sin(ang) * spd * 0.52 - 0.36,
          16 + Math.random() * 14,
          1.75,
          CHAKRI_DARK[ci]!,
          CHAKRI_LIGHT[ci]!,
          0.068,
          0.94,
          true,
        );
      }

      // Luminous spinning disc
      ctx.save();
      ctx.translate(ch.x, ch.y);
      ctx.scale(1, 0.45);
      ctx.strokeStyle = rgba(dark ? [253, 224, 71] : [217, 119, 6], 0.95 * t);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = rgba([255, 253, 232], 0.94 * t);
      ctx.beginPath();
      ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rising tilted Bottle Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 12) r.trail.shift();

      r.x += r.vx * step;
      r.y += r.vy * step;
      r.vy += r.gravity * step;

      for (let j = 1; j < r.trail.length; j++) {
        const p0 = r.trail[j - 1]!;
        const p1 = r.trail[j]!;
        const frac = j / r.trail.length;
        ctx.strokeStyle = rgba(
          dark ? [254, 240, 138] : [217, 119, 6],
          frac * (dark ? 0.85 : 0.72),
        );
        ctx.lineWidth = frac * 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      // Visible tilted miniature crimson-and-gold rocket sprite
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(Math.atan2(r.vy, r.vx) + Math.PI * 0.5);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-2.4, -4, 4.8, 8);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(3.4, -3.5);
      ctx.lineTo(-3.4, -3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (r.vy >= 0 || r.y <= r.targetY) {
        const colD = ROCKET_DARK[r.colorIdx]!;
        const colL = ROCKET_LIGHT[r.colorIdx]!;
        flashes.push({
          x: r.x,
          y: r.y,
          r: 4,
          maxR: width <= 560 ? 44 : 60,
          color: colD,
          lightColor: colL,
          life: 0,
          maxLife: 16,
        });
        // Festive double-ring peony burst
        const outer = 34;
        for (let k = 0; k < outer; k++) {
          const ang = (Math.PI * 2 * k) / outer + (Math.random() - 0.5) * 0.12;
          const spd = (width <= 560 ? 1.05 : 1.35) + Math.random() * 1.65;
          spawnSpark(
            r.x,
            r.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            34 + Math.random() * 20,
            1.9,
            k % 4 === 0 ? [253, 224, 71] : colD,
            k % 4 === 0 ? [217, 119, 6] : colL,
            0.036,
            0.958,
            false,
            k % 3 === 0,
          );
        }
        const inner = 16;
        for (let k = 0; k < inner; k++) {
          const ang = (Math.PI * 2 * k) / inner;
          const spd = (width <= 560 ? 0.6 : 0.8) + Math.random() * 0.45;
          spawnSpark(
            r.x,
            r.y,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            26 + Math.random() * 12,
            1.5,
            [255, 246, 200],
            [234, 88, 12],
            0.03,
            0.95,
            false,
            true,
          );
        }
        rockets.splice(i, 1);
      }
    }

    // Staccato Mirchi Ladi string pops
    for (let i = ladis.length - 1; i >= 0; i--) {
      const l = ladis[i]!;
      l.elapsed += dtMs;
      while (l.elapsed >= l.nextDelay && l.nextIdx < l.total) {
        l.elapsed -= l.nextDelay;
        l.nextDelay = 55 + Math.random() * 55;
        const px = l.startX + (l.nextIdx / (l.total - 1)) * l.span;
        l.nextIdx++;
        flashes.push({
          x: px,
          y: l.y,
          r: 2,
          maxR: 24,
          color: [251, 146, 60],
          lightColor: [234, 88, 12],
          life: 0,
          maxLife: 10,
        });
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI * Math.random();
          const spd = 1.1 + Math.random() * 2.3;
          const ci = k % GOLD_DARK.length;
          spawnSpark(
            px,
            l.y,
            Math.cos(a) * spd,
            Math.sin(a) * spd - 0.35,
            14 + Math.random() * 10,
            1.65,
            GOLD_DARK[ci]!,
            GOLD_LIGHT[ci]!,
            0.09,
            0.93,
            true,
          );
        }
        for (let k = 0; k < 3; k++) {
          shreds.push({
            x: px,
            y: l.y,
            vx: (Math.random() - 0.5) * 2.6,
            vy: -1.6 - Math.random() * 2.2,
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.36,
            color: k % 2 === 0 ? "#dc2626" : "#facc15",
            life: 0,
            maxLife: 56,
          });
        }
      }
      if (l.nextIdx >= l.total) ladis.splice(i, 1);
    }

    // Expanding warm flash blooms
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
      g.addColorStop(0, rgba(col, t * (dark ? 0.56 : 0.3)));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluttering red & gold paper shreds from Ladi pops
    for (let i = shreds.length - 1; i >= 0; i--) {
      const s = shreds[i]!;
      s.life += step;
      if (s.life >= s.maxLife) {
        shreds.splice(i, 1);
        continue;
      }
      s.vx *= Math.pow(0.965, step);
      s.vy += 0.095 * step;
      s.x += s.vx * step;
      s.y = Math.min(height - 5, s.y + s.vy * step);
      s.rot += s.vRot * step;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.fillRect(-2.6, -1.4, 5.2, 2.8);
      ctx.restore();
    }

    // Long-exposure spark trails
    if (dark) ctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 8) s.trail.shift();

      s.vx *= Math.pow(s.drag, step);
      s.vy = s.vy * Math.pow(s.drag, step) + s.gravity * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      if (s.bounce && s.y > height - 6) {
        s.y = height - 6;
        s.vy *= -0.34;
        s.vx *= 0.72;
      }
      s.life += step;

      const t = 1 - s.life / s.maxLife;
      if (t <= 0) {
        if (s.crackle && sparks.length < MAX_SPARKS - 6) {
          for (let k = 0; k < 4; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 0.7 + Math.random() * 1.3;
            spawnSpark(
              s.x,
              s.y,
              Math.cos(a) * spd,
              Math.sin(a) * spd,
              16 + Math.random() * 10,
              1.35,
              [255, 246, 200],
              [217, 119, 6],
              0.04,
              0.94,
              false,
              true,
            );
          }
        }
        sparks.splice(i, 1);
        continue;
      }

      const col = dark ? s.color : s.lightColor;
      const flicker =
        s.strobe && t < 0.45 ? (Math.sin(s.life * 2.4) > 0 ? 1 : 0.18) : 1;
      const alpha = Math.pow(t, 1.2) * (dark ? 0.96 : 0.86) * flicker;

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
        ? rgba([255, 253, 232], alpha)
        : rgba(col, Math.min(1, alpha * 1.1));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.66 * (0.45 + 0.55 * t), 0, Math.PI * 2);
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

export const diwali: Theme = {
  id: "diwali",
  name: "Diwali",
  greeting: "Happy Diwali!",
  when: "Oct–Nov (Lunar)",
  accent: "#f59e0b",
  runsOn: schedule.diwali,
  css,
  start,
};
