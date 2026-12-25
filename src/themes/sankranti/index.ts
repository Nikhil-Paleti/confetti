import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign, prefersReducedMotion } from "../shared/mount";
import themeCss from "./sankranti.css?raw";

const KITE_COLORS: readonly (readonly [string, string])[] = [
  ["#f97316", "#fde047"],
  ["#ec4899", "#fbcfe8"],
  ["#14b8a6", "#99f6e4"],
  ["#8b5cf6", "#ddd6fe"],
  ["#ef4444", "#fed7aa"],
];

function kiteSvg(primary: string, accent: string): string {
  return `<svg viewBox="0 0 48 76" fill="none">
    <path d="M24 44 C20 56, 30 62, 22 74" stroke="${primary}" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>
    <polygon fill="${primary}" points="24,2 44,22 24,44 4,22"/>
    <polygon fill="${accent}" points="24,2 44,22 24,22" opacity="0.55"/>
    <path d="M24 2v42M4 22c10-6 30-6 40 0" stroke="#fff" stroke-width="1.2" opacity="0.75"/>
    <polygon fill="${accent}" points="24,42 18,50 30,50"/>
  </svg>`;
}

const PONGAL_POT_SVG = `<svg viewBox="0 0 70 76" fill="none">
  <g class="steam" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" opacity="0.7">
    <path d="M26 16c-3-4 3-7 0-11"/>
    <path d="M35 14c-3-4 3-7 0-11"/>
    <path d="M44 16c-3-4 3-7 0-11"/>
  </g>
  <ellipse fill="#fff7ed" cx="35" cy="27" rx="18" ry="7"/>
  <path fill="#fff7ed" d="M22 28q2 8 6 7t5-5q3 7 8 6t4-8z"/>
  <ellipse fill="#c2410c" cx="35" cy="51" rx="24" ry="21"/>
  <rect fill="#9a3412" x="19" y="25" width="32" height="7" rx="3.5"/>
  <path d="M14 48c7 5 35 5 42 0" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M18 55c6 3.5 28 3.5 34 0" stroke="#fef08a" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>
  <path class="eyes" d="M28 45h0M42 45h0" stroke="#1d2433" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M31.5 51q3.5 3 7 0" stroke="#1d2433" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

const SPOOL_BIRD_SVG = `<svg viewBox="0 0 66 72" fill="none">
  <rect fill="#92400e" x="10" y="54" width="46" height="6" rx="3"/>
  <rect fill="#d97706" x="16" y="42" width="34" height="14" rx="4"/>
  <path d="M20 46h26M20 51h26" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/>
  <circle fill="#0ea5e9" cx="33" cy="28" r="13"/>
  <path fill="#0284c7" d="M17 29q8-5 14 2-6 8-14-2z"/>
  <polygon fill="#f59e0b" points="44,26 52,29 44,32"/>
  <path class="eyes" d="M37 25h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <path d="M29 40v4M37 40v4" stroke="#b45309" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 1, 14, 1, 15);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-sankranti");
  const cast = createLayer("confetti-cast confetti-sankranti-cast");

  const kiteCount = Math.min(11, Math.max(6, Math.floor(innerWidth / 150)));
  const kites: HTMLElement[] = [];
  for (let i = 0; i < kiteCount; i++) {
    const [c1, c2] = KITE_COLORS[i % KITE_COLORS.length]!;
    const wrap = document.createElement("div");
    wrap.className = "kite";
    wrap.style.setProperty("--x", `${6 + (i / kiteCount) * 86}%`);
    wrap.style.setProperty("--size", `${28 + (i % 3) * 8}px`);
    wrap.style.setProperty("--dur", `${18 + (i % 4) * 4}s`);
    wrap.style.setProperty("--start", `${-3 - i * 2.4}s`);
    wrap.style.setProperty(
      "--drift",
      `${(i % 2 === 0 ? 1 : -1) * (40 + (i % 3) * 25)}px`,
    );
    wrap.style.setProperty("--tilt", `${(i % 2 === 0 ? 1 : -1) * 14}deg`);
    wrap.style.setProperty("--rest-y", `${12 + (i % 4) * 14}%`);
    wrap.innerHTML = kiteSvg(c1, c2);
    stage.append(wrap);
    kites.push(wrap);
  }

  const potWrap = document.createElement("div");
  potWrap.className = "confetti-actor confetti-greeter pot-wrap";
  potWrap.append(createSign("Happy Sankranti!", "confetti-sankranti-sign"));
  potWrap.insertAdjacentHTML("beforeend", PONGAL_POT_SVG);

  const spoolWrap = document.createElement("div");
  spoolWrap.className = "confetti-actor spool-wrap";
  spoolWrap.innerHTML = SPOOL_BIRD_SVG;

  cast.append(spoolWrap, potWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));

  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const gust = (e.clientX / Math.max(1, innerWidth) - 0.5) * 24;
    for (const kite of kites) {
      kite.style.setProperty("--gust", `${gust.toFixed(1)}deg`);
    }
  };
  addEventListener("pointermove", onMove, { passive: true });

  return () => {
    stopDuck();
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
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
