import { prefersReducedMotion } from "./mount";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FireworksOptions {
  /** Palette of hex colors for shells and sparks. */
  colors: readonly string[];
  /** Average milliseconds between automatic ambient launches. */
  intervalMs?: number;
  /** Optional subtle fireflies drifting near the bottom that flee the cursor. */
  fireflies?: boolean;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

/**
 * Lightweight ballistic canvas fireworks engine (zero DOM churn, crisp DPR,
 * gravity-arcing starbursts, click anywhere to launch a shell, pauses when
 * the tab is hidden or reduced motion is requested).
 */
export function startFireworks({
  colors,
  intervalMs = 2400,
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

  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];
  const bugs: Firefly[] = fireflies
    ? Array.from({ length: 16 }, () => ({
        x: Math.random() * width,
        y: height - 28 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
      }))
    : [];

  const explode = (x: number, y: number, primary: string) => {
    const secondary = colors[Math.floor(Math.random() * colors.length)]!;
    const count = 26;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.4 + Math.random() * 2.9;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 42 + Math.random() * 26,
        color: i % 3 === 0 ? secondary : primary,
        size: 1.8 + Math.random() * 1.6,
      });
    }
  };

  const launch = (targetX?: number, targetY?: number) => {
    if (rockets.length > 5) return;
    const x = targetX ?? width * (0.14 + Math.random() * 0.72);
    const ty = targetY ?? height * (0.11 + Math.random() * 0.24);
    const startX = x + (Math.random() - 0.5) * 80;
    const steps = 34;
    rockets.push({
      x: startX,
      y: height - 8,
      vx: (x - startX) / steps,
      vy: (ty - (height - 8)) / steps - 0.5 * 0.08 * steps,
      targetY: ty,
      color: colors[Math.floor(Math.random() * colors.length)]!,
    });
  };

  let mouseX = -9999;
  let mouseY = -9999;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  const onDown = (e: PointerEvent) => {
    if (still || e.button !== 0) return;
    // Launch a celebratory rocket toward the clicked point in the upper 75%.
    launch(e.clientX, Math.min(e.clientY, height * 0.65));
  };

  addEventListener("resize", resize);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  // Draw gentle static starbursts if reduced motion is enabled.
  if (still) {
    if (ctx) {
      const spots = [
        [width * 0.18, height * 0.18, colors[0]!],
        [width * 0.82, height * 0.16, colors[1 % colors.length]!],
        [width * 0.52, height * 0.13, colors[2 % colors.length]!],
      ] as const;
      for (const [sx, sy, col] of spots) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (let k = 0; k < 10; k++) {
          const a = (Math.PI * 2 * k) / 10;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * 8, sy + Math.sin(a) * 8);
          ctx.lineTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 26);
          ctx.stroke();
        }
      }
    }
    return {
      canvas,
      stop: () => {
        removeEventListener("resize", resize);
        removeEventListener("pointermove", onMove);
        removeEventListener("pointerdown", onDown);
        canvas.remove();
      },
    };
  }

  let raf = 0;
  let lastLaunch = performance.now() - intervalMs * 0.7;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !ctx) return;

    ctx.clearRect(0, 0, width, height);

    if (now - lastLaunch > intervalMs) {
      lastLaunch = now;
      launch();
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]!;
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.08;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
      if (r.vy >= 0 || r.y <= r.targetY) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.975;
      s.vy = s.vy * 0.975 + 0.045;
      s.life++;
      const t = 1 - s.life / s.maxLife;
      if (t <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = t * 0.88;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of bugs) {
      b.phase += 0.045;
      b.vx += (Math.random() - 0.5) * 0.06;
      b.vy += (Math.random() - 0.5) * 0.05;
      const dx = b.x - mouseX;
      const dy = b.y - mouseY;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 1) {
        b.vx += (dx / dist) * 0.45;
        b.vy += (dy / dist) * 0.45;
      }
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.x = (b.x + b.vx + width) % width;
      b.y = Math.max(height - 170, Math.min(height - 22, b.y + b.vy));
      const glow = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(b.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  raf = requestAnimationFrame(tick);

  return {
    canvas,
    stop: () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      canvas.remove();
    },
  };
}
