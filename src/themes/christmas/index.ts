import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface CordNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
  pinned: boolean;
}

interface Bulb {
  nodeIdx: number;
  colorIdx: number;
  phase: number;
  swing: number;
  vSwing: number;
}

interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

const LIGHT_BULBS: readonly RGB[] = [
  [217, 152, 24], // warm gold
  [208, 38, 48], // ruby red
  [20, 148, 86], // evergreen emerald
  [218, 128, 18], // warm amber
];

const DARK_BULBS: readonly RGB[] = [
  [255, 236, 179], // warm incandescent white-gold
  [255, 78, 88], // luminous ruby
  [52, 211, 153], // glowing emerald
  [253, 198, 72], // golden bulb
];

/**
 * Christmas — Verlet-physics sagging evergreen fairy-light cord along the very
 * top edge (staying above y=28px, clear of topbar text) with strummable waves,
 * swinging glass teardrop bulbs with warm bokeh halos, and delicate sparse snow.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const segs = 36;
  const pinEvery = 6;
  let restLen = 0;
  let nodes: CordNode[] = [];
  const bulbs: Bulb[] = [];

  const buildCord = () => {
    const dx = width / segs;
    restLen = dx * 1.008;
    nodes = [];
    for (let i = 0; i <= segs; i++) {
      const pinned = i % pinEvery === 0;
      const local = (i % pinEvery) / pinEvery;
      const sag = pinned ? 0 : Math.sin(local * Math.PI) * 11;
      const x = i * dx;
      const y = 2 + sag;
      nodes.push({ x, y, ox: x, oy: y, pinned });
    }
    bulbs.length = 0;
    let bi = 0;
    for (let i = 1; i < segs; i++) {
      if (i % 2 === 1) {
        bulbs.push({
          nodeIdx: i,
          colorIdx: bi % LIGHT_BULBS.length,
          phase: bi * 0.95,
          swing: 0,
          vSwing: 0,
        });
        bi++;
      }
    }
  };
  buildCord();

  // Quiet, delicate snowfall distinct from Snow season's heavy drift
  const flakes: Flake[] = [];
  const makeFlake = (startY?: number): Flake => {
    const r = Math.random();
    const x =
      r < 0.36
        ? Math.random() * width * 0.2
        : r < 0.72
          ? width * (0.8 + Math.random() * 0.2)
          : Math.random() * width;
    return {
      x,
      y: startY ?? -6 - Math.random() * 20,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.4 + Math.random() * 0.55,
      r: 1.1 + Math.random() * 1.8,
      alpha: 0.35 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    };
  };
  for (let i = 0; i < 28; i++) {
    flakes.push(makeFlake(Math.random() * height));
  }

  const renderAll = (now: number) => {
    if (!ctx) return;
    const dark = isDarkMode();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    // Delicate ambient snowflakes
    for (const f of flakes) {
      ctx.fillStyle = dark
        ? rgba([226, 238, 255], f.alpha * 0.75)
        : rgba([148, 163, 184], f.alpha * 0.55);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sagging dark evergreen wire
    ctx.strokeStyle = dark ? "#1f3d2b" : "#1c3326";
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(nodes[0]!.x, nodes[0]!.y);
    for (let i = 1; i < nodes.length; i++) {
      const prev = nodes[i - 1]!;
      const cur = nodes[i]!;
      ctx.quadraticCurveTo(
        prev.x,
        prev.y,
        (prev.x + cur.x) * 0.5,
        (prev.y + cur.y) * 0.5,
      );
    }
    const last = nodes[nodes.length - 1]!;
    ctx.lineTo(last.x, last.y);
    ctx.stroke();

    // Teardrop glass bulbs + soft bokeh halos
    const palette = dark ? DARK_BULBS : LIGHT_BULBS;
    for (const b of bulbs) {
      const n = nodes[b.nodeIdx]!;
      const rgb = palette[b.colorIdx]!;
      const twinkle = 0.78 + 0.22 * Math.sin(now * 0.0024 + b.phase);

      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.rotate(b.swing);

      // Soft bokeh halo behind bulb
      if (dark) ctx.globalCompositeOperation = "lighter";
      const haloR = dark ? 22 : 12;
      const g = ctx.createRadialGradient(0, 7.5, 0.8, 0, 7.5, haloR);
      g.addColorStop(0, rgba(rgb, twinkle * (dark ? 0.42 : 0.24)));
      g.addColorStop(0.5, rgba(rgb, twinkle * (dark ? 0.14 : 0.08)));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 7.5, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      // Tiny evergreen/brass socket collar
      ctx.fillStyle = dark ? "#3f6212" : "#2d4739";
      ctx.fillRect(-1.8, 0, 3.6, 3.6);

      // Sculpted teardrop glass bulb
      ctx.fillStyle = rgba(rgb, dark ? 0.94 * twinkle : 0.9);
      ctx.beginPath();
      ctx.moveTo(-2, 3.4);
      ctx.bezierCurveTo(-4.3, 6.2, -3.5, 11.4, 0, 12.2);
      ctx.bezierCurveTo(3.5, 11.4, 4.3, 6.2, 2, 3.4);
      ctx.closePath();
      ctx.fill();

      // Tiny specular glass highlight
      ctx.fillStyle = dark
        ? "rgba(255, 255, 255, 0.72)"
        : "rgba(255, 255, 255, 0.58)";
      ctx.beginPath();
      ctx.ellipse(-1.1, 6.6, 0.9, 1.8, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    width = next.width;
    height = next.height;
    buildCord();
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
  let lastMy = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const mvx = Math.max(-22, Math.min(22, e.clientX - lastMx));
    const mvy = Math.max(-18, Math.min(18, e.clientY - lastMy));
    lastMx = e.clientX;
    lastMy = e.clientY;
    if (e.clientY > 82) return;

    // Strum the Verlet fairy-light cord and swing nearby bulbs
    for (const n of nodes) {
      if (n.pinned) continue;
      const d = Math.hypot(n.x - e.clientX, n.y - e.clientY);
      if (d < 85) {
        const force = (1 - d / 85) * 0.34;
        n.x += mvx * force * 0.2;
        n.y += Math.max(-5, Math.min(6, mvy * force + 1.2 * force));
      }
    }
    for (const b of bulbs) {
      const n = nodes[b.nodeIdx]!;
      const d = Math.hypot(n.x - e.clientX, n.y - e.clientY);
      if (d < 85) {
        b.vSwing += mvx * (1 - d / 85) * 0.012;
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    // Step Verlet cord with tight sag ceiling keeping bulbs clear of topbar text
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]!;
      if (n.pinned) continue;
      const vx = (n.x - n.ox) * 0.94;
      const vy = (n.y - n.oy) * 0.94;
      n.ox = n.x;
      n.oy = n.y;
      n.x += vx;
      n.y += vy + 0.14 + Math.sin(now * 0.0012 + i * 0.4) * 0.025;
    }

    for (let iter = 0; iter < 5; iter++) {
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i]!;
        const b = nodes[i + 1]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (dist - restLen) / dist;
        if (!a.pinned && !b.pinned) {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        } else if (!a.pinned) {
          a.x += dx * diff;
          a.y += dy * diff;
        } else if (!b.pinned) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        }
      }
    }

    // Clamp cord below y=17px so socket+bulb bottom stays above y=29px (topbar clear!)
    for (const n of nodes) {
      if (n.y < 1) n.y = 1;
      if (n.y > 17) n.y = 17;
    }

    // Damped pendulum swing for each glass bulb
    for (const b of bulbs) {
      const n = nodes[b.nodeIdx]!;
      const nx = n.x - n.ox;
      b.vSwing += -b.swing * 0.06 - nx * 0.025;
      b.vSwing *= 0.9;
      b.swing = Math.max(-0.55, Math.min(0.55, b.swing + b.vSwing));
    }

    // Update quiet sparse snowfall
    for (const f of flakes) {
      f.x += f.vx + Math.sin(now * 0.001 + f.phase) * 0.18;
      f.y += f.vy;
      if (f.y > height + 8) {
        const next = makeFlake();
        f.x = next.x;
        f.y = -6;
        f.vy = next.vy;
      }
      if (f.x > width + 8) f.x = -6;
      else if (f.x < -8) f.x = width + 6;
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

export const christmas: Theme = {
  id: "christmas",
  name: "Christmas",
  greeting: "Merry Christmas!",
  when: "Dec 24 – Dec 25",
  accent: "#dc2626",
  runsOn: schedule.christmas,
  css: baseCss,
  start,
};
