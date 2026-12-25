import { prefersReducedMotion } from "./mount";

export type RGB = readonly [number, number, number];

type ShellKind = "willow" | "chrysanthemum" | "ring" | "palm";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  colorIdx: number;
  trail: { x: number; y: number }[];
  kind: ShellKind;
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
  colorIdx: number;
  size: number;
  strobe: boolean;
  crackle: boolean;
  trail: { x: number; y: number }[];
}

interface Flash {
  x: number;
  y: number;
  r: number;
  colorIdx: number;
  life: number;
  maxLife: number;
}

export interface FireworksOptions {
  /** Vibrant jewel-toned palette calibrated for light backgrounds. */
  lightColors: readonly RGB[];
  /** Luminous glowing palette calibrated for dark backgrounds. */
  darkColors: readonly RGB[];
  /** Average milliseconds between automatic ambient launches. */
  intervalMs?: number;
}

const rgba = (rgb: RGB, a: number) =>
  `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

function isDarkMode(): boolean {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/**
 * Photographic long-exposure fireworks on a fully transparent high-DPI canvas:
 * - Rising mortar rockets with glowing spark trails
 * - Four shell choreographies: weeping willows, 3D spherical chrysanthemums,
 *   symmetric double rings, and secondary-crackle palms
 * - Live light/dark palette calibration so trails look equally crisp on light
 *   paper and dark charcoal backgrounds
 * - Click anywhere on open page space to launch a shell straight to your cursor
 */
export function startFireworks({
  lightColors,
  darkColors,
  intervalMs = 2200,
}: FireworksOptions): { canvas: HTMLCanvasElement; stop: () => void } {
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");

  const still = prefersReducedMotion();
  const ctx =
    typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;

  let width = innerWidth;
  let height = innerHeight;

  const resize = () => {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const palette = () => (isDarkMode() ? darkColors : lightColors);
  const pickColor = (idx: number): RGB => {
    const p = palette();
    return p[idx % p.length]!;
  };

  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];
  const flashes: Flash[] = [];

  const kinds: readonly ShellKind[] = [
    "willow",
    "chrysanthemum",
    "ring",
    "palm",
  ];
  let kindIdx = 0;

  const detonate = (r: Rocket) => {
    const altIdx = (r.colorIdx + 1) % lightColors.length;
    flashes.push({
      x: r.x,
      y: r.y,
      r: r.kind === "willow" ? 72 : 56,
      colorIdx: r.colorIdx,
      life: 0,
      maxLife: 16,
    });

    if (r.kind === "willow") {
      // Silky weeping willow: compact arching trails hugging the bottom edge
      const count = 42;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.1 + Math.random() * 1.85;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          drag: 0.966,
          gravity: 0.044,
          life: 0,
          maxLife: 62 + Math.random() * 24,
          colorIdx: i % 5 === 0 ? altIdx : r.colorIdx,
          size: 1.8 + Math.random() * 0.9,
          strobe: Math.random() < 0.34,
          crackle: false,
          trail: [],
        });
      }
    } else if (r.kind === "ring") {
      // Crisp symmetric double ring
      const outer = 28;
      for (let i = 0; i < outer; i++) {
        const angle = (Math.PI * 2 * i) / outer;
        const speed = 2.05 + (Math.random() - 0.5) * 0.16;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.96,
          gravity: 0.028,
          life: 0,
          maxLife: 50 + Math.random() * 12,
          colorIdx: r.colorIdx,
          size: 2.0,
          strobe: true,
          crackle: false,
          trail: [],
        });
      }
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14;
        const speed = 1.0 + Math.random() * 0.2;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.955,
          gravity: 0.024,
          life: 0,
          maxLife: 42 + Math.random() * 10,
          colorIdx: altIdx,
          size: 1.6,
          strobe: false,
          crackle: false,
          trail: [],
        });
      }
    } else if (r.kind === "palm") {
      // Bold arching palm fronds that pop into delicate secondary crackles
      const fronds = 13;
      for (let i = 0; i < fronds; i++) {
        const angle = (Math.PI * 2 * i) / fronds + (Math.random() - 0.5) * 0.12;
        const speed = 1.7 + Math.random() * 0.7;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          drag: 0.96,
          gravity: 0.044,
          life: 0,
          maxLife: 38 + Math.random() * 10,
          colorIdx: r.colorIdx,
          size: 2.2,
          strobe: false,
          crackle: true,
          trail: [],
        });
      }
    } else {
      // 3D-projected spherical chrysanthemum burst
      const count = 48;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.5 + Math.random() * 1.2;
        const vx = Math.sin(phi) * Math.cos(theta) * speed;
        const vy = Math.sin(phi) * Math.sin(theta) * speed;
        const depthScale = 0.72 + 0.5 * (Math.cos(phi) * 0.5 + 0.5);
        sparks.push({
          x: r.x,
          y: r.y,
          vx,
          vy,
          drag: 0.962,
          gravity: 0.032,
          life: 0,
          maxLife: 50 + Math.random() * 20,
          colorIdx: i % 4 === 0 ? altIdx : r.colorIdx,
          size: (1.45 + Math.random() * 0.9) * depthScale,
          strobe: Math.random() < 0.24,
          crackle: false,
          trail: [],
        });
      }
    }
  };

  const launch = (targetX?: number, targetY?: number) => {
    if (rockets.length > 5) return;
    // Keep ambient fireworks along the very bottom band of the viewport so
    // the rest of the page stays completely unobstructed.
    const x = targetX ?? width * (0.08 + Math.random() * 0.84);
    const ty = targetY ?? height * (0.8 + Math.random() * 0.1);
    const startX = x + (Math.random() - 0.5) * 32;
    const rise = Math.max(32, height - 4 - ty);
    const steps = Math.max(12, Math.min(22, Math.round(rise / 7)));
    const g = 0.085;
    rockets.push({
      x: startX,
      y: height - 4,
      vx: (x - startX) / steps,
      vy: (ty - (height - 4)) / steps - 0.5 * g * steps,
      targetY: ty,
      colorIdx: Math.floor(Math.random() * lightColors.length),
      trail: [],
      kind: kinds[kindIdx++ % kinds.length]!,
    });
  };

  const onDown = (e: PointerEvent) => {
    if (still || e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest("button, a, input, select, textarea, label")) return;
    launch(
      e.clientX,
      Math.max(height * 0.72, Math.min(e.clientY, height * 0.92)),
    );
  };

  addEventListener("resize", resize);
  addEventListener("pointerdown", onDown, { passive: true });

  const drawStatic = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const spots = [
      [width * 0.14, height * 0.86, 0],
      [width * 0.86, height * 0.84, 1],
      [width * 0.5, height * 0.88, 2],
    ] as const;
    for (const [sx, sy, ci] of spots) {
      const rgb = pickColor(ci);
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 36);
      g.addColorStop(0, rgba(rgb, 0.24));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(rgb, 0.7);
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      for (let k = 0; k < 16; k++) {
        const a = (Math.PI * 2 * k) / 16;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6);
        ctx.lineTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 26);
        ctx.stroke();
      }
    }
  };

  if (still) {
    drawStatic();
    const onResizeStatic = () => {
      resize();
      drawStatic();
    };
    removeEventListener("resize", resize);
    addEventListener("resize", onResizeStatic);
    return {
      canvas,
      stop: () => {
        removeEventListener("resize", onResizeStatic);
        removeEventListener("pointerdown", onDown);
        canvas.remove();
      },
    };
  }

  // Graceful opening salvo along the bottom edge.
  const t1 = setTimeout(() => launch(width * 0.84, height * 0.83), 140);
  const t2 = setTimeout(() => launch(width * 0.16, height * 0.86), 680);

  let raf = 0;
  let lastLaunch = performance.now();

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !ctx) return;

    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    if (dark) ctx.globalCompositeOperation = "lighter";

    if (now - lastLaunch > intervalMs) {
      lastLaunch = now;
      launch();
    }

    // Soft detonation bloom flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]!;
      f.life++;
      if (f.life >= f.maxLife) {
        flashes.splice(i, 1);
        continue;
      }
      const rgb = pickColor(f.colorIdx);
      const t = 1 - f.life / f.maxLife;
      const rad = f.r * (0.45 + (1 - t) * 1.1);
      const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, rad);
      grad.addColorStop(0, rgba(rgb, t * (dark ? 0.55 : 0.26)));
      grad.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising mortar rockets with crisp tails
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 11) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.088;

      const rgb = pickColor(r.colorIdx);
      for (let j = 1; j < r.trail.length; j++) {
        const p0 = r.trail[j - 1]!;
        const p1 = r.trail[j]!;
        const frac = j / r.trail.length;
        ctx.strokeStyle = rgba(rgb, frac * (dark ? 0.85 : 0.62));
        ctx.lineWidth = frac * 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      ctx.fillStyle = dark ? "rgba(255,253,242,0.98)" : rgba(rgb, 0.95);
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (r.vy >= -0.2 || r.y <= r.targetY) {
        detonate(r);
        rockets.splice(i, 1);
      }
    }

    // Long-exposure sparks with smooth tapered trails & luminous dark-mode glow
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 12) s.trail.shift();

      s.vx *= s.drag;
      s.vy = s.vy * s.drag + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.life++;

      const t = 1 - s.life / s.maxLife;
      if (t <= 0) {
        if (s.crackle && sparks.length < 360) {
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 0.9 + Math.random() * 1.5;
            sparks.push({
              x: s.x,
              y: s.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              drag: 0.945,
              gravity: 0.038,
              life: 0,
              maxLife: 24 + Math.random() * 12,
              colorIdx: (s.colorIdx + 1) % lightColors.length,
              size: 1.5,
              strobe: true,
              crackle: false,
              trail: [],
            });
          }
        }
        sparks.splice(i, 1);
        continue;
      }

      const rgb = pickColor(s.colorIdx);
      const flicker =
        s.strobe && t < 0.45 ? (Math.sin(s.life * 2.2) > 0 ? 1 : 0.16) : 1;
      const alpha = Math.pow(t, 1.35) * (dark ? 0.96 : 0.88) * flicker;

      if (s.trail.length > 1) {
        const first = s.trail[0]!;
        // Soft wide outer glow filament in dark mode
        if (dark) {
          ctx.strokeStyle = rgba(rgb, alpha * 0.28);
          ctx.lineWidth = s.size * 2.6 * (0.4 + 0.6 * t);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(first.x, first.y);
          for (let j = 1; j < s.trail.length; j++) {
            ctx.lineTo(s.trail[j]!.x, s.trail[j]!.y);
          }
          ctx.stroke();
        }

        // Crisp tapered inner filament
        for (let j = 1; j < s.trail.length; j++) {
          const p0 = s.trail[j - 1]!;
          const p1 = s.trail[j]!;
          const seg = j / s.trail.length;
          ctx.strokeStyle = rgba(rgb, alpha * seg * (dark ? 0.95 : 0.86));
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
        : rgba(rgb, Math.min(1, alpha * 1.1));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.68 * (0.45 + 0.55 * t), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  raf = requestAnimationFrame(tick);

  return {
    canvas,
    stop: () => {
      clearTimeout(t1);
      clearTimeout(t2);
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointerdown", onDown);
      canvas.remove();
    },
  };
}
