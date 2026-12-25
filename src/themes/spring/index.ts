import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface PetalTone {
  tip: RGB;
  base: RGB;
}

const LIGHT_TONES: readonly PetalTone[] = [
  { tip: [255, 240, 245], base: [244, 114, 182] },
  { tip: [252, 231, 243], base: [236, 72, 153] },
  { tip: [255, 247, 250], base: [249, 168, 212] },
  { tip: [253, 226, 234], base: [225, 102, 148] },
];

const DARK_TONES: readonly PetalTone[] = [
  { tip: [255, 245, 249], base: [244, 114, 182] },
  { tip: [252, 231, 243], base: [249, 168, 212] },
  { tip: [255, 250, 252], base: [251, 182, 206] },
  { tip: [253, 230, 238], base: [236, 112, 162] },
];

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  roll: number;
  vRoll: number;
  swayPhase: number;
  toneIdx: number;
  landed: boolean;
  restY: number;
  alpha: number;
  fading?: boolean;
}

/**
 * Spring & Cherry Blossoms — individual 3D-tumbling notched sakura petals
 * drifting on diagonal breezes (richer in the outer margins, sparse over page
 * text) and coming to rest individually along the bottom floor edge. Sweeping
 * the cursor stirs up a swirling wind vortex that lifts settled petals back
 * into flight.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const petals: Petal[] = [];
  const maxAirborne = 28;
  const maxLanded = 90;

  // Prefer outer left/right margins so the center reading column stays calm
  const pickSpawnX = (): number => {
    const r = Math.random();
    if (r < 0.42) return Math.random() * width * 0.16;
    if (r < 0.84) return width * (0.84 + Math.random() * 0.16);
    return width * (0.16 + Math.random() * 0.68);
  };

  const makePetal = (landed: boolean, startY?: number): Petal => {
    const restY = height - (6 + Math.random() * 19);
    return {
      x: landed ? Math.random() * width : pickSpawnX(),
      y: landed ? restY : (startY ?? -14 - Math.random() * 40),
      vx: landed ? 0 : 0.35 + Math.random() * 0.7,
      vy: landed ? 0 : 0.55 + Math.random() * 0.65,
      size: 6.5 + Math.random() * 5.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.032,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.02 + Math.random() * 0.025,
      roll: Math.random() * Math.PI * 2,
      vRoll: 0.014 + Math.random() * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      toneIdx: Math.floor(Math.random() * LIGHT_TONES.length),
      landed,
      restY,
      alpha: 1,
    };
  };

  // Seed a subtle resting scatter along the floor + gentle airborne blossoms
  for (let i = 0; i < 24; i++) petals.push(makePetal(true));
  for (let i = 0; i < 22; i++) {
    petals.push(makePetal(false, Math.random() * height * 0.85));
  }

  const drawPetal = (c: CanvasRenderingContext2D, p: Petal, dark: boolean) => {
    const tone = (dark ? DARK_TONES : LIGHT_TONES)[p.toneIdx]!;
    const s = p.size;
    const sx = Math.max(0.28, Math.abs(Math.cos(p.roll)));
    const sy = p.landed
      ? 0.42 + 0.16 * Math.abs(Math.cos(p.tilt))
      : Math.max(0.24, Math.abs(Math.cos(p.tilt)));

    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.scale(sx, sy);

    const g = c.createLinearGradient(0, s * 0.85, 0, -s);
    g.addColorStop(0, rgba(tone.base, p.alpha * (dark ? 0.9 : 0.85)));
    g.addColorStop(0.55, rgba(tone.tip, p.alpha * (dark ? 0.92 : 0.94)));
    g.addColorStop(1, rgba(tone.tip, p.alpha * (dark ? 0.96 : 0.96)));
    c.fillStyle = g;

    // Classic notched sakura petal silhouette
    c.beginPath();
    c.moveTo(0, s * 0.85);
    c.bezierCurveTo(s * 0.88, s * 0.48, s * 0.92, -s * 0.56, s * 0.24, -s);
    c.lineTo(0, -s * 0.68);
    c.lineTo(-s * 0.24, -s);
    c.bezierCurveTo(-s * 0.92, -s * 0.56, -s * 0.88, s * 0.48, 0, s * 0.85);
    c.closePath();
    c.fill();

    // Subtle delicate edge & center crease
    c.strokeStyle = rgba(tone.base, p.alpha * (dark ? 0.3 : 0.35));
    c.lineWidth = 0.55;
    c.stroke();

    c.beginPath();
    c.moveTo(0, s * 0.7);
    c.lineTo(0, -s * 0.35);
    c.stroke();

    c.restore();
  };

  const renderAll = () => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      if (p.landed) drawPetal(ctx, p, dark);
    }
    for (const p of petals) {
      if (!p.landed) drawPetal(ctx, p, dark);
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    const dy = next.height - height;
    const sx = width > 0 ? next.width / width : 1;
    width = next.width;
    height = next.height;
    for (const p of petals) {
      p.x *= sx;
      if (p.landed) {
        p.restY = Math.max(height - 26, Math.min(height - 5, p.restY + dy));
        p.y = p.restY;
      } else {
        p.restY = height - (6 + Math.random() * 19);
      }
    }
    if (still) renderAll();
  });

  if (still) {
    renderAll();
    return () => {
      stopResize();
      canvas.remove();
    };
  }

  let lastMx = 0;
  let lastMy = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const mvx = Math.max(-22, Math.min(22, e.clientX - lastMx));
    const mvy = Math.max(-22, Math.min(22, e.clientY - lastMy));
    lastMx = e.clientX;
    lastMy = e.clientY;
    const speed = Math.hypot(mvx, mvy);
    if (speed < 1.5) return;

    const radius = 125;
    for (const p of petals) {
      const dx = p.x - e.clientX;
      const dy = p.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 0.5) {
        const strength = (1 - dist / radius) * Math.min(1, speed / 12);
        if (p.landed) {
          p.landed = false;
          p.fading = false;
          p.alpha = 1;
          p.vy = -1.6 - Math.random() * 2.2 * strength;
          p.vx = mvx * 0.22 + (Math.random() - 0.5) * 1.4;
          p.vRot = (Math.random() - 0.5) * 0.14;
        } else {
          // Gentle swirling vortex around moving cursor
          p.vx += mvx * 0.08 * strength - (dy / dist) * strength * 0.3;
          p.vy +=
            mvy * 0.05 * strength +
            (dx / dist) * strength * 0.12 -
            0.14 * strength;
          p.vRot += (mvx >= 0 ? 1 : -1) * 0.02 * strength;
        }
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    let airborneCount = 0;
    let landedCount = 0;

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i]!;
      if (p.fading) {
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          petals.splice(i, 1);
          continue;
        }
      }

      if (p.landed) {
        landedCount++;
        continue;
      }

      airborneCount++;
      const breeze = Math.sin(now * 0.0008 + p.swayPhase) * 0.032 + 0.01;
      p.vx = (p.vx + breeze) * 0.985;
      p.vy = p.vy * 0.982 + 0.017;
      if (p.vy > 1.35) p.vy = 1.35;

      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot + p.vx * 0.008;
      p.tilt += p.vTilt;
      p.roll += p.vRoll;

      if (p.x > width + 24) p.x = -20;
      else if (p.x < -24) p.x = width + 20;

      if (p.y >= p.restY && p.vy > 0) {
        p.y = p.restY;
        p.vx = 0;
        p.vy = 0;
        p.landed = true;
        landedCount++;
        airborneCount--;
      }
    }

    if (airborneCount < maxAirborne && Math.random() < 0.08) {
      petals.push(makePetal(false));
    }

    // Smoothly fade the oldest landed petals above the floor cap
    if (landedCount > maxLanded) {
      let excess = landedCount - maxLanded;
      for (const p of petals) {
        if (excess <= 0) break;
        if (p.landed && !p.fading) {
          p.fading = true;
          excess--;
        }
      }
    }

    renderAll();
  };

  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    canvas.remove();
  };
}

export const spring: Theme = {
  id: "spring",
  name: "Spring & Cherry Blossoms",
  greeting: "Happy Spring!",
  when: "Mar 20 – Apr 10",
  accent: "#f472b6",
  runsOn: schedule.spring,
  css: baseCss,
  start,
};
