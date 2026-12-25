import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./christmas.css?raw";

const BULB_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#38bdf8", "#f43f5e"];

const xmasSign = svgSignGroup({
  text: "Merry Christmas!",
  bg: "#7f1d1d",
  border: "#facc15",
  ink: "#ffffff",
  post: "#dc2626",
  rightX: -12,
  topAccent: (x, y) =>
    `<circle fill="#16a34a" cx="${x + 10}" cy="${y}" r="3.8"/><circle fill="#dc2626" cx="${x + 14.5}" cy="${y - 1.2}" r="2.2"/>`,
});

// Four rounded Christmas friends: red-nosed reindeer, Santa-hat penguin
// (holding the festive signpost), smiling mini pine tree, and gingerbread bear.
const characters = `
<b><svg viewBox="0 -6 64 78" fill="none">
  <path d="M21 15l-7-12m3 6l-6-2M43 15l7-12m-3 6l6-2" stroke="#7c4a21" stroke-width="3.6" stroke-linecap="round"/>
  <ellipse fill="#b4733e" cx="14" cy="21" rx="6" ry="3.6" transform="rotate(-22 14 21)"/>
  <ellipse fill="#b4733e" cx="50" cy="21" rx="6" ry="3.6" transform="rotate(22 50 21)"/>
  <path fill="#b4733e" d="M32 39c14 0 21 12 21 33H11c0-21 7-33 21-33z"/>
  <rect fill="#b4733e" x="13" y="13" width="38" height="31" rx="15.5"/>
  <ellipse fill="#f4dec2" cx="32" cy="34" rx="10.5" ry="7.5"/>
  <path class="eyes" d="M23 25h0M41 25h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <circle class="nose" fill="#ef4444" cx="32" cy="32" r="4.4"/>
  <path d="M20 45h24" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/>
  <circle fill="#fbbf24" cx="32" cy="49" r="3"/>
</svg></b>
<b><svg viewBox="-6 -14 76 86" fill="none">
  ${xmasSign}
  <path fill="#dc2626" d="M16 14C18 -2 36 -8 48 6l-4 8z"/>
  <path d="M16 14h32" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
  <circle fill="#ffffff" cx="49" cy="6" r="4.2"/>
  <path d="M11 41 -4 45M53 41l4 12" stroke="#1f58cc" stroke-width="11" stroke-linecap="round"/>
  <path fill="#2f74fa" d="M32 8c13 0 21 9 21 23v21c0 13-8 20-21 20s-21-7-21-20V31C11 17 19 8 32 8z"/>
  <path fill="#fff" d="M32 25c3-5 14-5 14 5 0 5-2 7-2 13v9c0 10-5 14-12 14s-12-4-12-14v-9c0-6-2-8-2-13 0-10 11-10 14-5z"/>
  <path class="eyes" d="M25 29h0M39 29h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#fb8a00" d="M28 33h8q2 0 1 1.6l-3.8 4.4q-1.2 1.2-2.4 0L27 34.6Q26 33 28 33z"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <rect fill="#854d27" x="26" y="58" width="12" height="14" rx="2"/>
  <polygon fill="#15803d" points="32,12 10,41 54,41"/>
  <polygon fill="#16a34a" points="32,24 7,60 57,60"/>
  <path fill="#fbbf24" d="M32 2l2.2 5 5.4.5-4.1 3.5 1.2 5.3-4.7-2.8-4.7 2.8 1.2-5.3-4.1-3.5 5.4-.5z"/>
  <circle fill="#ef4444" cx="22" cy="36" r="3"/><circle fill="#38bdf8" cx="42" cy="38" r="3"/>
  <circle fill="#facc15" cx="19" cy="52" r="3"/><circle fill="#ff4f87" cx="45" cy="52" r="3"/>
  <path class="eyes" d="M27 45h0M37 45h0" stroke="#1d2433" stroke-width="3.6" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path d="M16 14h0M48 14h0" stroke="#a0673a" stroke-width="14" stroke-linecap="round"/>
  <path fill="#a0673a" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#a0673a" x="10" y="8" width="44" height="35" rx="17"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M26 32q6 4 12 0" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M23 47l9 4 9-4" stroke="#16a34a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle fill="#dc2626" cx="32" cy="58" r="3.4"/>
  <circle fill="#ffffff" cx="32" cy="66" r="3"/>
</svg></b>`;

function buildLightsSvg(): string {
  const scallops = 6;
  const width = 1200;
  const span = width / scallops;
  const paths: string[] = [];
  const bulbs: string[] = [];
  let idx = 0;

  for (let s = 0; s < scallops; s++) {
    const x0 = s * span;
    const x1 = (s + 1) * span;
    const xm = (x0 + x1) / 2;
    paths.push(`M${x0},2 Q${xm},20 ${x1},2`);
    for (const t of [0.22, 0.5, 0.78]) {
      const bx = x0 + span * t;
      const by = 2 + 18 * 2 * t * (1 - t);
      const color = BULB_COLORS[idx % BULB_COLORS.length]!;
      const delay = `${((idx % 5) * -0.55).toFixed(2)}s`;
      bulbs.push(
        `<g class="bulb" data-frac="${(bx / width).toFixed(4)}" style="--delay:${delay};--glow:${color}">` +
          `<rect x="${bx - 1.8}" y="${by - 1}" width="3.6" height="3.5" rx="1" fill="#334155"/>` +
          `<ellipse cx="${bx}" cy="${by + 6}" rx="3.8" ry="5.2" fill="${color}"/>` +
          `</g>`,
      );
      idx++;
    }
  }
  return `<svg viewBox="0 0 ${width} 32" preserveAspectRatio="none" fill="none">
    <path d="${paths.join(" ")}" stroke="light-dark(#334155, #64748b)" stroke-width="1.8"/>
    ${bulbs.join("")}
  </svg>`;
}

function start(): () => void {
  const lights = createLayer("confetti-xmas-lights");
  lights.innerHTML = buildLightsSvg();

  const snowStage = createLayer(
    "confetti-stage confetti-blend confetti-xmas-snow",
  );
  const count = Math.min(48, Math.max(20, Math.floor(innerWidth / 24)));
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    flake.style.setProperty("--near", `${Math.random()}`);
    flake.style.setProperty("--start", `${Math.random() * -28}s`);
    snowStage.append(flake);
  }

  const cast = createLayer("confetti-cast confetti-xmas-cast");
  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(lights, snowStage, cast);

  const stopDrift = attachDrift({
    layer: snowStage,
    cast,
    fallAnimation: "confetti-xmas-fall",
  });

  const bulbs = [...lights.querySelectorAll<SVGGElement>(".bulb")];
  const timers = new WeakMap<Element, ReturnType<typeof setTimeout>>();
  let lastX = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const vx = e.clientX - lastX;
    lastX = e.clientX;
    if (e.clientY > 74) return;
    const mx = e.clientX / Math.max(1, innerWidth);
    for (const b of bulbs) {
      const fx = Number(b.dataset.frac);
      if (Math.abs(mx - fx) < 0.045) {
        b.style.setProperty("--kick", `${vx >= 0 ? -16 : 16}deg`);
        b.classList.add("chime");
        const prev = timers.get(b);
        if (prev) clearTimeout(prev);
        timers.set(
          b,
          setTimeout(() => b.classList.remove("chime"), 520),
        );
      }
    }
  };
  addEventListener("pointermove", onMove, { passive: true });

  return () => {
    stopDrift();
    removeEventListener("pointermove", onMove);
    for (const b of bulbs) {
      const t = timers.get(b);
      if (t) clearTimeout(t);
    }
    lights.remove();
    snowStage.remove();
    cast.remove();
  };
}

export const christmas: Theme = {
  id: "christmas",
  name: "Christmas",
  greeting: "Merry Christmas!",
  when: "Dec 24 – Dec 25",
  accent: "#dc2626",
  runsOn: schedule.christmas,
  css: `${baseCss}\n${themeCss}`,
  start,
};
