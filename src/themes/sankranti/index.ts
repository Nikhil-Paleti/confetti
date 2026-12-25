import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./sankranti.css?raw";

const KITE_PALETTE: readonly (readonly [string, string])[] = [
  ["#f97316", "#fde047"],
  ["#ec4899", "#fbcfe8"],
  ["#14b8a6", "#99f6e4"],
  ["#8b5cf6", "#ddd6fe"],
  ["#ef4444", "#fed7aa"],
  ["#eab308", "#fef08a"],
];

const sankrantiSign = svgSignGroup({
  text: "Happy Sankranti!",
  bg: "#7c2d12",
  border: "#f97316",
  ink: "#fef3c7",
  post: "#c2410c",
  rightX: -8,
  topAccent: (x, y, w) =>
    `<polygon fill="#f97316" points="${x + 8},${y} ${x + 15},${y - 6} ${x + 22},${y}"/><polygon fill="#ec4899" points="${x + w / 2 - 7},${y} ${x + w / 2},${y - 6} ${x + w / 2 + 7},${y}"/><polygon fill="#14b8a6" points="${x + w - 22},${y} ${x + w - 15},${y - 6} ${x + w - 8},${y}"/>`,
});

// Four rounded Sankranti friends: smiling Pongal pot, kite-spool monkey
// (holding the bunting sign), sky bluebird, and marigold calf.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <g class="steam" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" opacity="0.75">
    <path d="M23 14c-3-4 3-7 0-10"/>
    <path d="M32 12c-3-4 3-7 0-10"/>
    <path d="M41 14c-3-4 3-7 0-10"/>
  </g>
  <ellipse fill="#fff7ed" cx="32" cy="26" rx="17" ry="6.5"/>
  <path fill="#fff7ed" d="M20 27q2 7 5.5 6t5-4.5q3 6.5 7.5 5.5t4-7z"/>
  <ellipse fill="#c2410c" cx="32" cy="50" rx="22" ry="20"/>
  <rect fill="#9a3412" x="17" y="24" width="30" height="6.5" rx="3.2"/>
  <path d="M13 47c6 4.5 32 4.5 38 0" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
  <path class="eyes" d="M25 43h0M39 43h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <path d="M29 49q3 2.5 6 0" stroke="#1d2433" stroke-width="2.4" stroke-linecap="round"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${sankrantiSign}
  <circle fill="#a0673a" cx="12" cy="27" r="7.5"/>
  <circle fill="#a0673a" cx="52" cy="27" r="7.5"/>
  <path fill="#a0673a" d="M32 42c13 0 20 11 20 30H12c0-19 7-30 20-30z"/>
  <rect fill="#a0673a" x="13" y="14" width="38" height="32" rx="16"/>
  <ellipse fill="#f7dec0" cx="32" cy="33" rx="14" ry="11"/>
  <path d="M13 48 -6 45" stroke="#a0673a" stroke-width="8" stroke-linecap="round"/>
  <path class="eyes" d="M25 29h0M39 29h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M22 48h20" stroke="#14b8a6" stroke-width="7.5" stroke-linecap="round"/>
  <rect fill="#d97706" x="21" y="55" width="22" height="10" rx="3"/>
  <path d="M24 58h16M24 62h16" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <rect fill="#92400e" x="10" y="57" width="44" height="6" rx="3"/>
  <rect fill="#d97706" x="16" y="46" width="32" height="12" rx="3.5"/>
  <path fill="#2f74fa" d="M32 16c13 0 19 10 19 22 0 10-7 15-19 15s-19-5-19-15c0-12 6-22 19-22z"/>
  <ellipse fill="#dbeafe" cx="32" cy="41" rx="11" ry="9"/>
  <path class="eyes" d="M25 30h0M39 30h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#fb8a00" points="29,34 35,34 32,39"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#f5ede3" cx="12" cy="24" rx="8" ry="4.5" transform="rotate(-18 12 24)"/>
  <ellipse fill="#f5ede3" cx="52" cy="24" rx="8" ry="4.5" transform="rotate(18 52 24)"/>
  <path d="M22 14c-2-5 1-8 5-7M42 14c2-5-1-8-5-7" stroke="#d97706" stroke-width="3.6" stroke-linecap="round"/>
  <path fill="#f5ede3" d="M32 40c14 0 21 12 21 32H11c0-20 7-32 21-32z"/>
  <rect fill="#f5ede3" x="12" y="14" width="40" height="32" rx="16"/>
  <ellipse fill="#fda4af" cx="32" cy="38" rx="12" ry="7.5"/>
  <path class="eyes" d="M24 27h0M40 27h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <circle fill="#9f1239" cx="28" cy="38" r="1.8"/><circle fill="#9f1239" cx="36" cy="38" r="1.8"/>
  <path d="M20 48q12 7 24 0" stroke="#f97316" stroke-width="6.5" stroke-linecap="round"/>
</svg></b>`;

interface KiteState {
  homeX: number;
  homeY: number;
  anchorX: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
  group: SVGGElement;
  stringPath: SVGPathElement;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-sankranti");
  const cast = createLayer("confetti-cast confetti-sankranti-cast");

  const sky = document.createElementNS(SVG_NS, "svg");
  sky.setAttribute("class", "confetti-sankranti-sky");
  stage.append(sky);

  const slots = [
    { fx: 0.12, fy: 0.16, ax: 0.08, s: 1.05 },
    { fx: 0.28, fy: 0.24, ax: 0.22, s: 0.85 },
    { fx: 0.48, fy: 0.13, ax: 0.44, s: 0.95 },
    { fx: 0.68, fy: 0.21, ax: 0.72, s: 0.9 },
    { fx: 0.86, fy: 0.15, ax: 0.92, s: 1.05 },
    { fx: 0.8, fy: 0.34, ax: 0.88, s: 0.78 },
  ];

  const kites: KiteState[] = slots.map((slot, i) => {
    const [c1, c2] = KITE_PALETTE[i % KITE_PALETTE.length]!;
    const str = document.createElementNS(SVG_NS, "path");
    str.setAttribute("fill", "none");
    str.setAttribute(
      "stroke",
      "light-dark(rgba(71,85,105,0.22), rgba(226,232,240,0.18))",
    );
    str.setAttribute("stroke-width", "1.15");
    sky.append(str);

    const g = document.createElementNS(SVG_NS, "g");
    g.innerHTML = `
      <path d="M0 22 C-5 34, 6 42, -3 54" stroke="${c1}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.8"/>
      <polygon fill="${c1}" points="0,-20 18,0 0,22 -18,0"/>
      <polygon fill="${c2}" points="0,-20 18,0 0,0" opacity="0.6"/>
      <path d="M0 -20v42M-18 0c8-5 28-5 36 0" stroke="#fff" stroke-width="1.2" opacity="0.78" fill="none"/>
      <polygon fill="${c2}" points="0,20 -6,28 6,28"/>
    `;
    sky.append(g);

    const hx = slot.fx * innerWidth;
    const hy = slot.fy * innerHeight;
    return {
      homeX: hx,
      homeY: hy,
      anchorX: slot.ax * innerWidth,
      x: hx,
      y: hy,
      vx: 0,
      vy: 0,
      phase: i * 1.15,
      size: slot.s,
      group: g,
      stringPath: str,
    };
  });

  const renderKites = (t: number) => {
    const h = innerHeight;
    for (const k of kites) {
      const swayX = Math.sin(t * 0.0011 + k.phase) * 14;
      const swayY = Math.cos(t * 0.0014 + k.phase) * 9;
      const kx = k.x + swayX;
      const ky = k.y + swayY;
      const tilt = Math.max(
        -34,
        Math.min(34, k.vx * 3.8 + Math.sin(t * 0.0012 + k.phase) * 8),
      );
      k.group.setAttribute(
        "transform",
        `translate(${kx.toFixed(1)}, ${ky.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${k.size})`,
      );
      const midX = (kx + k.anchorX) * 0.5 + swayX * 1.2;
      const midY = (ky + h) * 0.58;
      k.stringPath.setAttribute(
        "d",
        `M${kx.toFixed(1)},${(ky + 8).toFixed(1)} Q${midX.toFixed(1)},${midY.toFixed(1)} ${k.anchorX.toFixed(1)},${h}`,
      );
    }
  };

  const onResize = () => {
    slots.forEach((slot, i) => {
      const k = kites[i]!;
      k.homeX = slot.fx * innerWidth;
      k.homeY = slot.fy * innerHeight;
      k.anchorX = slot.ax * innerWidth;
    });
    renderKites(performance.now());
  };

  let lastMouseX = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const gustX = Math.max(-18, Math.min(18, e.clientX - lastMouseX)) * 0.14;
    lastMouseX = e.clientX;
    for (const k of kites) {
      const dx = k.x - e.clientX;
      const dy = k.y - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 220 && dist > 1) {
        const push = (1 - dist / 220) * 1.6;
        k.vx += (dx / dist) * push + gustX;
        k.vy += (dy / dist) * push - 0.6;
      }
    }
  };

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll("b"));
  addEventListener("resize", onResize);
  addEventListener("pointermove", onMove, { passive: true });

  renderKites(0);
  let raf = 0;
  if (!prefersReducedMotion()) {
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      for (const k of kites) {
        k.vx += (k.homeX - k.x) * 0.018;
        k.vy += (k.homeY - k.y) * 0.018;
        k.vx *= 0.91;
        k.vy *= 0.91;
        k.x += k.vx;
        k.y += k.vy;
      }
      renderKites(now);
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    stopDuck();
    removeEventListener("resize", onResize);
    removeEventListener("pointermove", onMove);
    stage.remove();
    cast.remove();
  };
}

export const sankranti: Theme = {
  id: "sankranti",
  name: "Makar Sankranti / Pongal",
  greeting: "Happy Sankranti!",
  when: "Jan 14 – Jan 15",
  accent: "#f97316",
  runsOn: schedule.sankranti,
  css: `${baseCss}\n${themeCss}`,
  start,
};
