import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface LeafTone {
  body: RGB;
  edge: RGB;
  vein: RGB;
}

const LIGHT_TONES: readonly LeafTone[] = [
  { body: [185, 48, 34], edge: [130, 26, 18], vein: [110, 22, 16] }, // crimson maple
  { body: [217, 119, 6], edge: [154, 72, 6], vein: [128, 56, 8] }, // amber gold
  { body: [194, 84, 34], edge: [138, 52, 18], vein: [112, 40, 14] }, // burnt copper
  { body: [184, 134, 24], edge: [132, 92, 14], vein: [108, 72, 12] }, // harvest ochre
];

const DARK_TONES: readonly LeafTone[] = [
  { body: [224, 74, 52], edge: [164, 42, 28], vein: [252, 165, 148] },
  { body: [245, 158, 11], edge: [180, 96, 8], vein: [253, 224, 130] },
  { body: [234, 112, 54], edge: [168, 68, 28], vein: [253, 186, 116] },
  { body: [217, 168, 42], edge: [156, 114, 20], vein: [254, 240, 138] },
];

interface Leaf {
  kind: "maple" | "oak";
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
  phase: number;
  toneIdx: number;
  landed: boolean;
  restY: number;
  alpha: number;
  fading?: boolean;
}

/**
 * Thanksgiving — individual 3D-tumbling 5-point maple and lobed oak autumn
 * leaves with delicate stems and veins drifting mostly in the outer margins and
 * settling individually along the bottom floor. Sweeping the mouse rakes them
 * into swirling tumbling eddies.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const leaves: Leaf[] = [];
  const maxAirborne = 18;
  const maxLanded = 85;

  const pickSpawnX = (): number => {
    const r = Math.random();
    if (r < 0.42) return Math.random() * width * 0.16;
    if (r < 0.84) return width * (0.84 + Math.random() * 0.16);
    return width * (0.16 + Math.random() * 0.68);
  };

  const makeLeaf = (landed: boolean, startY?: number): Leaf => {
    const restY = height - (7 + Math.random() * 20);
    return {
      kind: Math.random() < 0.56 ? "maple" : "oak",
      x: landed ? Math.random() * width : pickSpawnX(),
      y: landed ? restY : (startY ?? -18 - Math.random() * 40),
      vx: landed ? 0 : 0.25 + Math.random() * 0.65,
      vy: landed ? 0 : 0.58 + Math.random() * 0.68,
      size: 10 + Math.random() * 6.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.036,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.018 + Math.random() * 0.022,
      roll: Math.random() * Math.PI * 2,
      vRoll: 0.015 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
      toneIdx: Math.floor(Math.random() * LIGHT_TONES.length),
      landed,
      restY,
      alpha: 1,
    };
  };

  for (let i = 0; i < 26; i++) leaves.push(makeLeaf(true));
  for (let i = 0; i < 16; i++) {
    leaves.push(makeLeaf(false, Math.random() * height * 0.86));
  }

  const drawMaple = (c: CanvasRenderingContext2D, s: number) => {
    // Stylized 5-point sugar maple silhouette
    c.beginPath();
    c.moveTo(0, s * 0.68);
    c.lineTo(-s * 0.34, s * 0.42);
    c.lineTo(-s * 0.88, s * 0.46);
    c.lineTo(-s * 0.68, s * 0.14);
    c.lineTo(-s * 1.02, -s * 0.16);
    c.lineTo(-s * 0.48, -s * 0.24);
    c.lineTo(-s * 0.54, -s * 0.62);
    c.lineTo(-s * 0.18, -s * 0.44);
    c.lineTo(0, -s * 1.04);
    c.lineTo(s * 0.18, -s * 0.44);
    c.lineTo(s * 0.54, -s * 0.62);
    c.lineTo(s * 0.48, -s * 0.24);
    c.lineTo(s * 1.02, -s * 0.16);
    c.lineTo(s * 0.68, s * 0.14);
    c.lineTo(s * 0.88, s * 0.46);
    c.lineTo(s * 0.34, s * 0.42);
    c.closePath();
  };

  const drawOak = (c: CanvasRenderingContext2D, s: number) => {
    // Classic rounded-lobe autumn oak leaf
    c.beginPath();
    c.moveTo(0, s * 0.72);
    c.bezierCurveTo(
      -s * 0.45,
      s * 0.68,
      -s * 0.58,
      s * 0.36,
      -s * 0.36,
      s * 0.22,
    );
    c.bezierCurveTo(
      -s * 0.74,
      s * 0.14,
      -s * 0.74,
      -s * 0.22,
      -s * 0.38,
      -s * 0.26,
    );
    c.bezierCurveTo(
      -s * 0.62,
      -s * 0.44,
      -s * 0.5,
      -s * 0.8,
      -s * 0.2,
      -s * 0.72,
    );
    c.bezierCurveTo(
      -s * 0.12,
      -s * 1.04,
      s * 0.12,
      -s * 1.04,
      s * 0.2,
      -s * 0.72,
    );
    c.bezierCurveTo(
      s * 0.5,
      -s * 0.8,
      s * 0.62,
      -s * 0.44,
      s * 0.38,
      -s * 0.26,
    );
    c.bezierCurveTo(
      s * 0.74,
      -s * 0.22,
      s * 0.74,
      s * 0.14,
      s * 0.36,
      s * 0.22,
    );
    c.bezierCurveTo(s * 0.58, s * 0.36, s * 0.45, s * 0.68, 0, s * 0.72);
    c.closePath();
  };

  const drawLeaf = (c: CanvasRenderingContext2D, l: Leaf, dark: boolean) => {
    const tone = (dark ? DARK_TONES : LIGHT_TONES)[l.toneIdx]!;
    const s = l.size;
    const sx = Math.max(0.3, Math.abs(Math.cos(l.roll)));
    const sy = l.landed
      ? 0.38 + 0.18 * Math.abs(Math.cos(l.tilt))
      : Math.max(0.28, Math.abs(Math.cos(l.tilt)));

    c.save();
    c.translate(l.x, l.y);
    c.rotate(l.rot);
    c.scale(sx, sy);

    if (l.kind === "maple") drawMaple(c, s);
    else drawOak(c, s);

    c.fillStyle = rgba(tone.body, l.alpha * (dark ? 0.92 : 0.9));
    c.fill();
    c.strokeStyle = rgba(tone.edge, l.alpha * 0.55);
    c.lineWidth = 0.75;
    c.stroke();

    // Stem + central midrib + delicate side veins
    c.strokeStyle = rgba(tone.vein, l.alpha * (dark ? 0.48 : 0.42));
    c.lineWidth = 0.7;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0, s * 1.05);
    c.lineTo(0, -s * 0.8);
    if (l.kind === "maple") {
      c.moveTo(0, s * 0.28);
      c.lineTo(-s * 0.72, -s * 0.12);
      c.moveTo(0, s * 0.28);
      c.lineTo(s * 0.72, -s * 0.12);
      c.moveTo(0, s * 0.38);
      c.lineTo(-s * 0.62, s * 0.34);
      c.moveTo(0, s * 0.38);
      c.lineTo(s * 0.62, s * 0.34);
    } else {
      c.moveTo(0, s * 0.22);
      c.lineTo(-s * 0.38, -s * 0.04);
      c.moveTo(0, s * 0.22);
      c.lineTo(s * 0.38, -s * 0.04);
      c.moveTo(0, -s * 0.18);
      c.lineTo(-s * 0.3, -s * 0.46);
      c.moveTo(0, -s * 0.18);
      c.lineTo(s * 0.3, -s * 0.46);
    }
    c.stroke();

    c.restore();
  };

  const renderAll = () => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.clearRect(0, 0, width, height);
    for (const l of leaves) {
      if (l.landed) drawLeaf(ctx, l, dark);
    }
    for (const l of leaves) {
      if (!l.landed) drawLeaf(ctx, l, dark);
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    const dy = next.height - height;
    const sx = width > 0 ? next.width / width : 1;
    width = next.width;
    height = next.height;
    for (const l of leaves) {
      l.x *= sx;
      if (l.landed) {
        l.restY = Math.max(height - 29, Math.min(height - 6, l.restY + dy));
        l.y = l.restY;
      } else {
        l.restY = height - (7 + Math.random() * 20);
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
    const mvx = Math.max(-24, Math.min(24, e.clientX - lastMx));
    const mvy = Math.max(-24, Math.min(24, e.clientY - lastMy));
    lastMx = e.clientX;
    lastMy = e.clientY;
    const speed = Math.hypot(mvx, mvy);
    if (speed < 1.5) return;

    const radius = 135;
    for (const l of leaves) {
      const dx = l.x - e.clientX;
      const dy = l.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 0.5) {
        const strength = (1 - dist / radius) * Math.min(1, speed / 12);
        if (l.landed) {
          l.landed = false;
          l.fading = false;
          l.alpha = 1;
          l.vy = -1.7 - Math.random() * 2.4 * strength;
          l.vx = mvx * 0.24 + (Math.random() - 0.5) * 1.5;
          l.vRot = (Math.random() - 0.5) * 0.16;
        } else {
          l.vx += mvx * 0.08 * strength - (dy / dist) * strength * 0.28;
          l.vy +=
            mvy * 0.05 * strength +
            (dx / dist) * strength * 0.12 -
            0.12 * strength;
          l.vRot += (mvx >= 0 ? 1 : -1) * 0.025 * strength;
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
    for (let i = leaves.length - 1; i >= 0; i--) {
      const l = leaves[i]!;
      if (l.fading) {
        l.alpha -= 0.015;
        if (l.alpha <= 0) {
          leaves.splice(i, 1);
          continue;
        }
      }
      if (l.landed) {
        landedCount++;
        continue;
      }

      airborneCount++;
      const gust = Math.sin(now * 0.0009 + l.phase) * 0.042 + 0.01;
      l.vx = (l.vx + gust) * 0.982;
      l.vy = Math.min(1.45, l.vy * 0.98 + 0.022);
      l.x += l.vx;
      l.y += l.vy;
      l.rot += l.vRot + l.vx * 0.012;
      l.tilt += l.vTilt;
      l.roll += l.vRoll;

      if (l.x > width + 26) l.x = -22;
      else if (l.x < -26) l.x = width + 22;

      if (l.y >= l.restY && l.vy > 0) {
        l.y = l.restY;
        l.vx = 0;
        l.vy = 0;
        l.landed = true;
        landedCount++;
        airborneCount--;
      }
    }

    if (airborneCount < maxAirborne && Math.random() < 0.06) {
      leaves.push(makeLeaf(false));
    }

    if (landedCount > maxLanded) {
      let excess = landedCount - maxLanded;
      for (const l of leaves) {
        if (excess <= 0) break;
        if (l.landed && !l.fading) {
          l.fading = true;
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

export const thanksgiving: Theme = {
  id: "thanksgiving",
  name: "Thanksgiving",
  greeting: "Happy Thanksgiving!",
  when: "4th Thu of Nov",
  accent: "#d97706",
  runsOn: schedule.thanksgiving,
  css: baseCss,
  start,
};
