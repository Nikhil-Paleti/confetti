import type { Theme } from "..";
import { schedule } from "../schedule";
import { bear, bunny, draw, fox, penguin } from "../shared/animals";
import baseCss from "../shared/base.css?raw";
import { createCanvas, isDarkMode, rgba, type RGB } from "../shared/canvas";
import castCss from "../shared/cast.css?raw";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import sankrantiCss from "./sankranti.css?raw";

/** An arm that holds a string, in its animal's drawing. */
interface Arm {
  /** The shoulder. */
  x: number;
  y: number;
  length: number;
  /** -1 for the arm on the left of the drawing, 1 for the one on the right. */
  side: -1 | 1;
}
const LEFT: Arm = { x: 18, y: 56, length: 22, side: -1 };
const RIGHT: Arm = { x: 46, y: 56, length: 22, side: 1 };

/** How far right of the shoulder and above it a kite flies, in animal widths. */
interface Spot {
  x: number;
  y: number;
}

interface KiteLook {
  who: string;
  arm: Arm;
  size: number;
  spot: Spot;
  /** Its place in a narrow window. Kites without one don't fly there. */
  narrow?: Spot;
  light: readonly [RGB, RGB];
  dark: readonly [RGB, RGB];
  tail: RGB;
}

const KITES: readonly KiteLook[] = [
  {
    who: "fox",
    arm: { ...LEFT, x: 17 },
    size: 21,
    spot: { x: -0.2, y: 4.1 },
    narrow: { x: -0.08, y: 2.3 },
    light: [
      [234, 88, 12], // saffron
      [245, 158, 11], // gold
    ],
    dark: [
      [251, 146, 60],
      [253, 224, 71],
    ],
    tail: [249, 115, 22],
  },
  {
    who: "bear",
    arm: LEFT,
    size: 18,
    spot: { x: -0.25, y: 2.4 },
    light: [
      [13, 148, 136], // peacock teal
      [45, 212, 191], // mint
    ],
    dark: [
      [45, 212, 191],
      [153, 246, 228],
    ],
    tail: [20, 184, 166],
  },
  {
    who: "bear",
    arm: RIGHT,
    size: 19,
    spot: { x: 1.15, y: 3.6 },
    narrow: { x: 0.4, y: 1.9 },
    light: [
      [219, 39, 119], // magenta
      [244, 114, 182], // rose
    ],
    dark: [
      [244, 114, 182],
      [251, 207, 232],
    ],
    tail: [236, 72, 153],
  },
  {
    who: "bunny",
    arm: LEFT,
    size: 22,
    spot: { x: -0.95, y: 3.6 },
    narrow: { x: -0.15, y: 2.6 },
    light: [
      [29, 78, 216], // cobalt
      [56, 189, 248], // sky
    ],
    dark: [
      [96, 165, 250],
      [186, 230, 253],
    ],
    tail: [56, 189, 248],
  },
  {
    who: "bunny",
    arm: RIGHT,
    size: 17,
    spot: { x: 0.1, y: 2.5 },
    light: [
      [190, 18, 60], // crimson
      [245, 158, 11], // amber
    ],
    dark: [
      [251, 113, 133],
      [252, 211, 77],
    ],
    tail: [244, 63, 94],
  },
];

interface TailNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

interface Kite {
  look: KiteLook;
  size: number;
  /** Makes each kite sway in its own time. */
  phase: number;
  path: Element;
  /** How wide its animal is on the page, and that against its viewBox. */
  width: number;
  scale: number;
  shoulderX: number;
  shoulderY: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  /** How tight the string is, from 0 to 1. A gust pulls it. */
  taut: number;
  tail: TailNode[];
}

const TAIL_NODES = 6;
const TAIL_SEG = 7.5;
const FRAME = 1000 / 60;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** The middle of the bottom edge of a kite's paper tail. */
const tailRoot = (k: Kite) => ({
  x: k.x - Math.sin(k.angle) * k.size * 1.38,
  y: k.y + Math.cos(k.angle) * k.size * 1.38,
});

const arms = (color: string, width: number, count: number) =>
  `<path class="arm" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`.repeat(
    count,
  );

// The penguin stands on its feet, 2 up from where the snow has it.
const cast = `
<b class="fox">${draw(fox, arms("#fb8a00", 9.5, 1))}</b>
<b class="bear">${draw(bear, arms("#cbdcf8", 10, 2))}</b>
<b class="bunny">${draw(bunny, arms("#ffb3c9", 10, 2))}</b>
<b class="penguin">${draw(
  { ...penguin, box: "-6 -12 76 86" },
  `<path d="M53 43l4 12" stroke="#1f58cc" stroke-width="11" stroke-linecap="round"/>
  <path d="M23.5 71.5h4M36.5 71.5h4" stroke="#fb8a00" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M15 50 2 42" stroke="#1f58cc" stroke-width="11" stroke-linecap="round"/>`,
)}</b>`;

function drawKite(c: CanvasRenderingContext2D, k: Kite, t: number) {
  const { arm } = k.look;
  const dark = isDarkMode();
  const [p1, p2] = dark ? k.look.dark : k.look.light;
  const s = k.size;

  // The arm turns toward its kite, and the string starts in its paw.
  const out = clamp(
    Math.atan2((k.x - k.shoulderX) * arm.side, k.shoulderY - k.y),
    0.66,
    1.1,
  );
  const reachX = arm.side * Math.sin(out) * arm.length;
  const reachY = -Math.cos(out) * arm.length;
  k.path.setAttribute("d", `M${arm.x} ${arm.y}l${reachX} ${reachY}`);
  const pawX = k.shoulderX + reachX * k.scale;
  const pawY = k.shoulderY + reachY * k.scale;
  const slack =
    (1 - k.taut * 0.8) *
    (0.28 + Math.sin(t * 0.0011 + k.phase) * 0.05) *
    k.width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = dark ? "rgba(226,232,240,.5)" : "rgba(51,65,85,.5)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(pawX, pawY);
  c.quadraticCurveTo(
    (k.x + pawX) / 2 + arm.side * slack * 0.4,
    (k.y + pawY) / 2 + slack,
    k.x - Math.sin(k.angle) * s * 0.25,
    k.y + Math.cos(k.angle) * s * 0.25,
  );
  c.stroke();

  // The silk tail, with two bows
  c.strokeStyle = rgba(k.look.tail, dark ? 0.75 : 0.65);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(k.tail[0]!.x, k.tail[0]!.y);
  for (let i = 1; i < TAIL_NODES; i++) {
    const [a, b] = [k.tail[i - 1]!, k.tail[i]!];
    c.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  c.lineTo(k.tail[TAIL_NODES - 1]!.x, k.tail[TAIL_NODES - 1]!.y);
  c.stroke();
  c.fillStyle = rgba(p2, 0.85);
  for (const i of [2, 4]) {
    c.beginPath();
    c.arc(k.tail[i]!.x, k.tail[i]!.y, 1.9, 0, Math.PI * 2);
    c.fill();
  }

  // The paper: a tail, the diamond and its two folds, then the spars
  const paper = (fill: string, ...points: [number, number][]) => {
    c.fillStyle = fill;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x * s, y * s);
    c.closePath();
    c.fill();
  };
  c.save();
  c.translate(k.x, k.y);
  c.rotate(k.angle);
  paper(rgba(p2, 1), [0, 0.9], [-0.34, 1.38], [0.34, 1.38]);
  paper(rgba(p1, 1), [0, -1], [0.92, 0], [0, 1], [-0.92, 0]);
  paper(rgba(p2, dark ? 0.68 : 0.58), [0, -1], [0.92, 0], [0, 0.16]);
  paper(rgba(p2, dark ? 0.35 : 0.32), [-0.92, 0], [0, 0.16], [0, 1]);
  c.strokeStyle = "rgba(255,255,255,.8)";
  c.lineWidth = 1.15;
  c.beginPath();
  c.moveTo(0, -s * 0.96);
  c.lineTo(0, s * 0.96);
  c.moveTo(-s * 0.88, 0);
  c.quadraticCurveTo(0, -s * 0.44, s * 0.88, 0);
  c.stroke();
  c.restore();
}

/** Moves a kite by one 60th of a second. */
function fly(k: Kite, now: number, windowWidth: number) {
  const wind = Math.sin(now * 0.0007) * 0.16 + Math.cos(now * 0.0016) * 0.06;
  const swayX = Math.sin(now * 0.0008 + k.phase) * 0.194 * k.width;
  const swayY = Math.cos(now * 0.001 + k.phase) * 0.125 * k.width;
  k.vx = (k.vx + (k.homeX + swayX - k.x) * 0.02 + wind * 0.1) * 0.91;
  k.vy = (k.vy + (k.homeY + swayY - k.y) * 0.022) * 0.91;
  k.x = clamp(k.x + k.vx, 24, windowWidth - 24);
  k.y = clamp(k.y + k.vy, 30, k.shoulderY - 1.1 * k.width);
  k.taut = Math.max(0, k.taut - 0.02);
  const lean =
    clamp(k.vx * 0.085, -0.55, 0.55) + Math.sin(now * 0.0012 + k.phase) * 0.1;
  k.angle += (lean - k.angle) * 0.12;

  // Verlet integration on the silk tail
  const root = tailRoot(k);
  k.tail[0] = { ...root, ox: root.x, oy: root.y };
  for (let i = 1; i < TAIL_NODES; i++) {
    const n = k.tail[i]!;
    const vx = (n.x - n.ox) * 0.88;
    const vy = (n.y - n.oy) * 0.88;
    n.ox = n.x;
    n.oy = n.y;
    const flutter = Math.sin(now * 0.005 + k.phase + i * 0.9) * 0.24;
    n.x += vx + wind + flutter - k.vx * 0.08;
    n.y += vy + 0.34;
  }
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < TAIL_NODES - 1; i++) {
      const [a, b] = [k.tail[i]!, k.tail[i + 1]!];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const off = (d - TAIL_SEG) / d;
      // The first is tied to the kite.
      const share = i ? 0.5 : 0;
      a.x += dx * off * share;
      a.y += dy * off * share;
      b.x -= dx * off * (1 - share);
      b.y -= dy * off * (1 - share);
    }
  }
}

/**
 * Makar Sankranti / Pongal: a fox, a bear and a bunny fly paper kites from the
 * bottom of the window, and a penguin holds the sign. The mouse blows the
 * kites about, and a click on open space lifts them.
 */
function start(): () => void {
  const { canvas, ctx, getSize, onResize } = createCanvas();
  const layer = createLayer("confetti-cast");
  layer.innerHTML = cast;
  document.body.append(canvas, layer);
  const still = prefersReducedMotion();
  let kites: Kite[] = [];

  /** Puts each kite above its animal, wherever the window has that now. */
  const place = () => {
    const narrow = getSize().width < 1000;
    const before = kites;
    kites = KITES.flatMap((look, i) => {
      const spot = narrow ? look.narrow : look.spot;
      if (!spot) return [];
      const { arm } = look;
      const who = layer.querySelector<HTMLElement>(`.${look.who}`)!;
      const [left, top, boxWidth] = who
        .querySelector("svg")!
        .getAttribute("viewBox")!
        .split(" ")
        .map(Number) as [number, number, number];
      const width = who.offsetWidth;
      const scale = width / boxWidth;
      const shoulderX = who.offsetLeft + (arm.x - left) * scale;
      const shoulderY = who.offsetTop + (arm.y - top) * scale;
      const homeX = shoulderX + spot.x * width;
      const homeY = shoulderY - spot.y * width;
      const old = before.find((k) => k.look === look);
      const kite: Kite = {
        vx: 0,
        vy: 0,
        angle: i % 2 ? 0.12 : -0.14,
        taut: 0,
        ...old,
        look,
        size: narrow ? 13 : look.size,
        phase: i * 1.37,
        path: who.querySelectorAll(".arm")[arm.side > 0 ? 1 : 0]!,
        width,
        scale,
        shoulderX,
        shoulderY,
        homeX,
        homeY,
        // From where it was, so that a resize doesn't make it jump.
        x: homeX + (old ? old.x - old.homeX : 0),
        y: homeY + (old ? old.y - old.homeY : 0),
        tail: [],
      };
      const root = tailRoot(kite);
      kite.tail = Array.from({ length: TAIL_NODES }, (_, n) => {
        const x = root.x - n * 2.5;
        const y = root.y + n * TAIL_SEG * 0.95;
        return { x, y, ox: x, oy: y };
      });
      return [kite];
    });
    if (still) render(0);
  };
  const render = (t: number) => {
    if (!ctx) return;
    const { width, height } = getSize();
    ctx.clearRect(0, 0, width, height);
    for (const k of kites) drawKite(ctx, k, t);
  };
  place();
  const stopResize = onResize(place);

  let raf = 0;
  let last: number | undefined;
  let owed = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    // The same speed on every screen, and no rush after a hidden tab.
    owed = Math.min(owed + now - (last ?? now), 100);
    last = now;
    for (; owed >= FRAME; owed -= FRAME) {
      for (const k of kites) fly(k, now, getSize().width);
    }
    render(now);
  };

  let mouse: { x: number; y: number } | undefined;
  const onMove = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
    if (pointerType !== "mouse") return;
    const vx = clamp(x - (mouse?.x ?? x), -20, 20);
    const vy = clamp(y - (mouse?.y ?? y), -20, 20);
    mouse = { x, y };
    for (const k of kites) {
      const dx = k.x - x;
      const dy = k.y - y;
      const far = Math.hypot(dx, dy);
      if (far >= 220 || far <= 1) continue;
      const push = (1 - far / 220) * 1.1;
      k.vx += (dx / far + vx * 0.12) * push;
      k.vy += ((dy / far) * 0.65 + vy * 0.09 - 0.3) * push;
      k.taut = Math.min(1, k.taut + push * 0.5);
    }
  };
  const onDown = ({ button, target, clientX: x, clientY: y }: PointerEvent) => {
    if (button !== 0) return;
    const controls = "button, a, input, select, textarea, label";
    if ((target as Element | null)?.closest?.(controls)) return;
    const reach = Math.max(260, innerWidth * 0.35);
    for (const k of kites) {
      const far = Math.hypot(k.x - x, k.y - y);
      if (far >= reach) continue;
      const lift = (1 - far / reach) * 4.2;
      k.vx += (k.x >= x ? 1 : -1) * lift * 0.45;
      k.vy -= lift;
      k.taut = 1;
    }
  };
  if (!still) {
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    stopResize();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    canvas.remove();
    layer.remove();
  };
}

export const sankranti: Theme = {
  id: "sankranti",
  name: "Makar Sankranti / Pongal",
  greeting: "Happy Sankranti!",
  when: "Jan 14 – Jan 15",
  accent: "#f97316",
  runsOn: schedule.sankranti,
  css: `${baseCss}\n${castCss}\n${sankrantiCss}`,
  start,
};
