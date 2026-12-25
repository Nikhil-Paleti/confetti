import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import { prefersReducedMotion } from "../shared/mount";

interface Node {
  x: number;
  y: number;
  ox: number;
  oy: number;
  pinned: boolean;
}

interface CornerRibbon {
  side: "left" | "right";
  color: RGB;
  edgeLight: RGB;
  edgeDark: RGB;
  nodes: Node[];
  restLen: number;
  bandHeight: number;
  yOffset: number;
  phase: number;
}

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
  kind: "marigold" | "jasmine" | "leaf";
  landed: boolean;
  restY: number;
  alpha: number;
  fading?: boolean;
  phase: number;
}

const BANDS: readonly { color: RGB; edgeLight: RGB; edgeDark: RGB }[] = [
  {
    color: [255, 153, 51],
    edgeLight: [204, 102, 10],
    edgeDark: [255, 186, 102],
  }, // saffron
  {
    color: [248, 250, 252],
    edgeLight: [148, 163, 184],
    edgeDark: [226, 232, 240],
  }, // white
  { color: [19, 136, 8], edgeLight: [14, 96, 8], edgeDark: [74, 222, 128] }, // india green
];

const PETAL_COLORS: Record<Petal["kind"], readonly [RGB, RGB]> = {
  marigold: [
    [255, 153, 51],
    [217, 119, 6],
  ],
  jasmine: [
    [255, 253, 248],
    [186, 198, 214],
  ],
  leaf: [
    [22, 146, 28],
    [15, 102, 18],
  ],
};

/**
 * Indian Independence Day — fluid Verlet-cloth saffron, white, and green silk
 * corner ribbons draped cleanly inside the outer top corners (clear of the
 * topbar wordmark and buttons) rippling with cursor wind, paired with sparse
 * marigold and jasmine petals settling individually along the bottom floor.
 */
function start(): () => void {
  const handle = createCanvas();
  const { canvas, ctx } = handle;
  document.body.append(canvas);

  const still = prefersReducedMotion();
  let { width, height } = handle.getSize();

  const segs = 10;
  const bandHeight = 10.5;

  const buildCorner = (side: "left" | "right"): CornerRibbon[] => {
    const span = Math.min(124, Math.max(76, width * 0.1));
    const restLen = span / segs;
    const list: CornerRibbon[] = [];

    for (let b = 0; b < BANDS.length; b++) {
      const spec = BANDS[b]!;
      const yOffset = 3 + b * (bandHeight + 1.5);
      const nodes: Node[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = side === "left" ? i * restLen : width - i * restLen;
        // Gentle diagonal corner drape staying well above y=48px
        const sag = Math.sin(t * Math.PI) * 10 + t * 5;
        const y = yOffset + sag;
        nodes.push({
          x,
          y,
          ox: x,
          oy: y,
          pinned: i === 0 || i === segs,
        });
      }
      list.push({
        side,
        color: spec.color,
        edgeLight: spec.edgeLight,
        edgeDark: spec.edgeDark,
        nodes,
        restLen: restLen * 1.03,
        bandHeight,
        yOffset,
        phase: b * 0.7 + (side === "right" ? 1.8 : 0),
      });
    }
    return list;
  };

  let ribbons: CornerRibbon[] = [
    ...buildCorner("left"),
    ...buildCorner("right"),
  ];

  const petals: Petal[] = [];
  const maxAirborne = 14;
  const maxLanded = 46;

  const pickMarginX = (): number =>
    Math.random() < 0.5
      ? Math.random() * width * 0.14
      : width * (0.86 + Math.random() * 0.14);

  const makePetal = (landed: boolean, startY?: number): Petal => {
    const r = Math.random();
    const kind: Petal["kind"] =
      r < 0.5 ? "marigold" : r < 0.8 ? "jasmine" : "leaf";
    const restY = height - (6 + Math.random() * 17);
    return {
      x: landed ? Math.random() * width : pickMarginX(),
      y: landed ? restY : (startY ?? -12 - Math.random() * 30),
      vx: landed ? 0 : (Math.random() - 0.5) * 0.45,
      vy: landed ? 0 : 0.48 + Math.random() * 0.55,
      size: 5 + Math.random() * 3.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.02 + Math.random() * 0.025,
      kind,
      landed,
      restY,
      alpha: 1,
      phase: Math.random() * Math.PI * 2,
    };
  };

  for (let i = 0; i < 18; i++) petals.push(makePetal(true));
  for (let i = 0; i < 10; i++) {
    petals.push(makePetal(false, 60 + Math.random() * (height - 100)));
  }

  const drawRibbon = (
    c: CanvasRenderingContext2D,
    r: CornerRibbon,
    dark: boolean,
  ) => {
    const n = r.nodes;
    const h = r.bandHeight;
    const isWhite = r.color[0] > 230 && r.color[1] > 230;

    c.save();
    c.beginPath();
    c.moveTo(n[0]!.x, n[0]!.y);
    for (let i = 1; i < n.length; i++) {
      const prev = n[i - 1]!;
      const cur = n[i]!;
      c.quadraticCurveTo(
        prev.x,
        prev.y,
        (prev.x + cur.x) * 0.5,
        (prev.y + cur.y) * 0.5,
      );
    }
    const last = n[n.length - 1]!;
    c.lineTo(last.x, last.y);

    // Taper smoothly toward inner edge for a graceful corner silk pennant
    for (let i = n.length - 1; i >= 0; i--) {
      const t = i / (n.length - 1);
      const localH = h * (1 - t * 0.48);
      c.lineTo(n[i]!.x, n[i]!.y + localH);
    }
    c.closePath();

    const g = c.createLinearGradient(n[0]!.x, n[0]!.y, last.x, last.y + h);
    const alpha = dark ? 0.9 : isWhite ? 0.94 : 0.88;
    g.addColorStop(0, rgba(r.color, alpha));
    g.addColorStop(
      0.5,
      rgba(isWhite ? [255, 255, 255] : r.color, dark ? 0.95 : 0.92),
    );
    g.addColorStop(1, rgba(r.color, alpha * 0.86));
    c.fillStyle = g;
    c.fill();

    // Subtle silk sheen / crisp edge definition (especially white on light paper)
    c.strokeStyle = rgba(
      dark ? r.edgeDark : r.edgeLight,
      isWhite && !dark ? 0.42 : 0.3,
    );
    c.lineWidth = isWhite && !dark ? 0.85 : 0.65;
    c.stroke();

    // Tiny Ashoka-blue brass pin at outer corner anchor
    c.fillStyle = dark ? "#93c5fd" : "#1e3a8a";
    c.beginPath();
    c.arc(
      n[0]!.x + (r.side === "left" ? 3 : -3),
      n[0]!.y + h * 0.42,
      1.8,
      0,
      Math.PI * 2,
    );
    c.fill();
    c.restore();
  };

  const drawPetal = (c: CanvasRenderingContext2D, p: Petal, dark: boolean) => {
    const [fill, edge] = PETAL_COLORS[p.kind];
    const s = p.size;
    const sy = p.landed
      ? 0.42 + 0.14 * Math.abs(Math.cos(p.tilt))
      : Math.max(0.25, Math.abs(Math.cos(p.tilt)));

    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.scale(1, sy);

    c.fillStyle = rgba(fill, p.alpha * (dark ? 0.9 : 0.88));
    c.beginPath();
    c.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = rgba(edge, p.alpha * (dark ? 0.32 : 0.42));
    c.lineWidth = 0.6;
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
    for (const r of ribbons) {
      drawRibbon(ctx, r, dark);
    }
  };

  const stopResize = handle.onResize(() => {
    const next = handle.getSize();
    const dy = next.height - height;
    const sx = width > 0 ? next.width / width : 1;
    width = next.width;
    height = next.height;
    ribbons = [...buildCorner("left"), ...buildCorner("right")];
    for (const p of petals) {
      p.x *= sx;
      if (p.landed) {
        p.restY = Math.max(height - 25, Math.min(height - 5, p.restY + dy));
        p.y = p.restY;
      } else {
        p.restY = height - (6 + Math.random() * 17);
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

    // Ripple Verlet silk ribbons with cursor wind
    for (const r of ribbons) {
      for (const node of r.nodes) {
        if (node.pinned) continue;
        const d = Math.hypot(node.x - e.clientX, node.y - e.clientY);
        if (d < 110) {
          const force = (1 - d / 110) * 0.38;
          node.x += mvx * force;
          node.y += mvy * force * 0.55;
        }
      }
    }

    // Lift nearby petals on bottom sweep
    const speed = Math.hypot(mvx, mvy);
    if (speed < 1.5) return;
    for (const p of petals) {
      const dx = p.x - e.clientX;
      const dy = p.y - e.clientY;
      const d = Math.hypot(dx, dy);
      if (d < 110 && d > 0.5) {
        const strength = (1 - d / 110) * Math.min(1, speed / 12);
        if (p.landed) {
          p.landed = false;
          p.fading = false;
          p.alpha = 1;
          p.vy = -1.4 - Math.random() * 1.9 * strength;
          p.vx = mvx * 0.2 + (Math.random() - 0.5) * 1.1;
        } else {
          p.vx += mvx * 0.06 * strength;
          p.vy += mvy * 0.04 * strength - 0.1 * strength;
        }
      }
    }
  };

  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;

    // Step Verlet silk ribbons with gentle breeze and tight sag clamp (<=48px)
    for (const r of ribbons) {
      const nodes = r.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        if (n.pinned) continue;
        const vx = (n.x - n.ox) * 0.94;
        const vy = (n.y - n.oy) * 0.94;
        n.ox = n.x;
        n.oy = n.y;
        const wind = Math.sin(now * 0.0022 + r.phase + i * 0.55) * 0.16;
        n.x += vx + (r.side === "left" ? 0.05 : -0.05) * wind;
        n.y += vy + 0.1 + wind * 0.4;
      }

      // Distance constraints keep each strip smooth & elastic
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i]!;
          const b = nodes[i + 1]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - r.restLen) / dist;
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

      // Clamp inner-corner drop below y=48px so topbar text stays untouched
      const maxY =
        44 - (2 - Math.floor((r.yOffset - 3) / (bandHeight + 1.5))) * 3;
      for (const n of nodes) {
        if (n.y < 1) n.y = 1;
        if (n.y > maxY) n.y = maxY;
      }
    }

    // Update drifting/resting marigold & jasmine petals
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
      p.vx = (p.vx + Math.sin(now * 0.001 + p.phase) * 0.024) * 0.985;
      p.vy = Math.min(1.25, p.vy * 0.985 + 0.016);
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.tilt += p.vTilt;

      if (p.x > width + 18) p.x = -14;
      else if (p.x < -18) p.x = width + 14;

      if (p.y >= p.restY && p.vy > 0) {
        p.y = p.restY;
        p.vx = 0;
        p.vy = 0;
        p.landed = true;
        landedCount++;
        airborneCount--;
      }
    }

    if (airborneCount < maxAirborne && Math.random() < 0.04) {
      petals.push(makePetal(false));
    }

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

export const independenceDayIn: Theme = {
  id: "independence-day-in",
  name: "Indian Independence Day",
  greeting: "Happy Independence Day!",
  when: "Aug 15",
  accent: "#ff9933",
  runsOn: schedule.independenceDayIn,
  css: baseCss,
  start,
};
