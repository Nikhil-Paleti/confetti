import { isDarkMode, rgba, type RGB } from "./canvas";
import { prefersReducedMotion } from "./mount";

export type { RGB };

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

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  size: number;
}

export interface FireworksOptions {
  /** Vibrant jewel-toned palette calibrated for light backgrounds. */
  lightColors: readonly RGB[];
  /** Luminous glowing palette calibrated for dark backgrounds. */
  darkColors: readonly RGB[];
  /** Average milliseconds between automatic ambient launches. */
  intervalMs?: number;
  /** Optional warm-gold summer fireflies drifting in the bottom band. */
  fireflies?: boolean;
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
  fireflies = false,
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
        const speed = 1.0 + Math.random() * 1.75;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          drag: 0.968,
          gravity: 0.036,
          life: 0,
          maxLife: 76 + Math.random() * 28,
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
        const speed = 1.9 + (Math.random() - 0.5) * 0.14;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.964,
          gravity: 0.024,
          life: 0,
          maxLife: 60 + Math.random() * 14,
          colorIdx: r.colorIdx,
          size: 2.0,
          strobe: true,
          crackle: false,
          trail: [],
        });
      }
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14;
        const speed = 0.95 + Math.random() * 0.18;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.96,
          gravity: 0.02,
          life: 0,
          maxLife: 50 + Math.random() * 12,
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
        const speed = 1.55 + Math.random() * 0.65;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.32,
          drag: 0.964,
          gravity: 0.036,
          life: 0,
          maxLife: 48 + Math.random() * 12,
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
        const speed = 1.35 + Math.random() * 1.15;
        const vx = Math.sin(phi) * Math.cos(theta) * speed;
        const vy = Math.sin(phi) * Math.sin(theta) * speed;
        const depthScale = 0.72 + 0.5 * (Math.cos(phi) * 0.5 + 0.5);
        sparks.push({
          x: r.x,
          y: r.y,
          vx,
          vy,
          drag: 0.966,
          gravity: 0.026,
          life: 0,
          maxLife: 62 + Math.random() * 24,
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
    const rise = Math.max(36, height - 4 - ty);
    const steps = Math.max(22, Math.min(32, Math.round(rise / 4.2)));
    const g = 0.068;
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

  const bugs: Firefly[] = [];
  if (fireflies) {
    for (let i = 0; i < 18; i++) {
      bugs.push({
        x: Math.random() * width,
        y: height - (20 + Math.random() * 105),
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0018 + Math.random() * 0.0016,
        size: 1.5 + Math.random() * 1.1,
      });
    }
  }

  const onMoveBugs = (e: PointerEvent) => {
    if (still || !fireflies || e.pointerType !== "mouse") return;
    for (const b of bugs) {
      const dx = b.x - e.clientX;
      const dy = b.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 0.5) {
        const push = (1 - dist / 110) * 0.45;
        b.vx += (dx / dist) * push;
        b.vy += (dy / dist) * push;
      }
    }
  };

  addEventListener("resize", resize);
  addEventListener("pointerdown", onDown, { passive: true });
  if (fireflies) addEventListener("pointermove", onMoveBugs, { passive: true });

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
    if (fireflies) {
      const dark = isDarkMode();
      for (const b of bugs) {
        const rad = b.size * 5;
        const g = ctx.createRadialGradient(b.x, b.y, 0.5, b.x, b.y, rad);
        g.addColorStop(0, rgba([253, 224, 71], dark ? 0.65 : 0.5));
        g.addColorStop(1, rgba([253, 224, 71], 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
        ctx.fill();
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
        if (fireflies) removeEventListener("pointermove", onMoveBugs);
        canvas.remove();
      },
    };
  }

  // Graceful opening salvo along the bottom edge.
  const t1 = setTimeout(() => launch(width * 0.84, height * 0.83), 220);
  const t2 = setTimeout(() => launch(width * 0.16, height * 0.86), 1050);

  let raf = 0;
  let lastFrame = 0;
  let autoElapsed = 0;
  let trailAcc = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !ctx) {
      lastFrame = now;
      return;
    }

    const dtMs = lastFrame ? Math.min(40, now - lastFrame) : 16.67;
    lastFrame = now;
    const step = dtMs / 16.67;
    trailAcc += dtMs;
    const recordTrail = trailAcc >= 16;
    if (recordTrail) trailAcc %= 16;

    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    if (dark) ctx.globalCompositeOperation = "lighter";

    autoElapsed += dtMs;
    if (autoElapsed >= intervalMs) {
      autoElapsed = 0;
      launch();
    }

    // Soft detonation bloom flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]!;
      f.life += step;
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
      if (recordTrail || r.trail.length === 0) {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 11) r.trail.shift();
      }

      r.x += r.vx * step;
      r.y += r.vy * step;
      r.vy += 0.068 * step;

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
      if (recordTrail || s.trail.length === 0) {
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 12) s.trail.shift();
      }

      const dragStep = Math.pow(s.drag, step);
      s.vx *= dragStep;
      s.vy = s.vy * dragStep + s.gravity * step;
      s.x += s.vx * step;
      s.y += s.vy * step;
      s.life += step;

      const t = 1 - s.life / s.maxLife;
      if (t <= 0) {
        if (s.crackle && sparks.length < 360) {
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 0.85 + Math.random() * 1.35;
            sparks.push({
              x: s.x,
              y: s.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              drag: 0.95,
              gravity: 0.032,
              life: 0,
              maxLife: 28 + Math.random() * 14,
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

    // Optional warm-gold bioluminescent summer fireflies drifting low
    if (fireflies) {
      const bugDrag = Math.pow(0.975, step);
      for (const b of bugs) {
        b.vx += Math.sin(now * 0.0009 + b.phase) * 0.012 * step;
        b.vy += Math.cos(now * 0.0011 + b.phase * 1.3) * 0.008 * step;
        b.vx *= bugDrag;
        b.vy *= bugDrag;
        b.x += b.vx * step;
        b.y += b.vy * step;

        const minY = height - 128;
        const maxY = height - 20;
        if (b.y < minY) b.vy += (minY - b.y) * 0.008 * step;
        if (b.y > maxY) b.vy -= (b.y - maxY) * 0.012 * step;
        if (b.x < -12) b.x = width + 12;
        else if (b.x > width + 12) b.x = -12;

        const pulse =
          0.25 +
          0.75 * Math.pow(0.5 + 0.5 * Math.sin(now * b.speed + b.phase), 2);
        const haloR = b.size * (dark ? 7.5 : 5.2);
        const g = ctx.createRadialGradient(b.x, b.y, 0.2, b.x, b.y, haloR);
        const glow: RGB = dark ? [255, 232, 118] : [217, 148, 12];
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
      if (fireflies) removeEventListener("pointermove", onMoveBugs);
      canvas.remove();
    },
  };
}
