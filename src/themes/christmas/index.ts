import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./christmas.css?raw";

const BULB_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#38bdf8", "#f43f5e"];

const REINDEER_SVG = `<svg viewBox="0 0 72 82" fill="none">
  <path d="M24 24l-8-14m4 7l-7-2m3-4l2-7M48 24l8-14m-4 7l7-2m-3-4l-2-7" stroke="#7c4a21" stroke-width="3.6" stroke-linecap="round"/>
  <ellipse fill="#b4733e" cx="17" cy="30" rx="6" ry="3.6" transform="rotate(-22 17 30)"/>
  <ellipse fill="#b4733e" cx="55" cy="30" rx="6" ry="3.6" transform="rotate(22 55 30)"/>
  <path fill="#b4733e" d="M36 48c13 0 20 12 20 34H16c0-22 7-34 20-34z"/>
  <rect fill="#b4733e" x="17" y="21" width="38" height="32" rx="16"/>
  <ellipse fill="#f4dec2" cx="36" cy="43" rx="10.5" ry="7.5"/>
  <path class="eyes" d="M27 34h0M45 34h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <circle class="nose" fill="#ef4444" cx="36" cy="41" r="4.5"/>
  <path d="M24 54h24" stroke="#dc2626" stroke-width="7.5" stroke-linecap="round"/>
  <circle fill="#fbbf24" cx="36" cy="58" r="3.4"/>
</svg>`;

const TREE_SVG = `<svg viewBox="0 0 68 80" fill="none">
  <rect fill="#854d27" x="28" y="64" width="12" height="16" rx="2"/>
  <polygon fill="#15803d" points="34,12 10,44 58,44"/>
  <polygon fill="#16a34a" points="34,26 7,66 61,66"/>
  <path fill="#fbbf24" d="M34 2l2.4 5.4 5.8.6-4.4 3.8 1.3 5.7-5.1-3-5.1 3 1.3-5.7-4.4-3.8 5.8-.6z"/>
  <circle fill="#ef4444" cx="25" cy="37" r="3.2"/>
  <circle fill="#38bdf8" cx="42" cy="41" r="3.2"/>
  <circle fill="#facc15" cx="22" cy="55" r="3.2"/>
  <circle fill="#f43f5e" cx="45" cy="56" r="3.2"/>
  <circle fill="#ffffff" cx="34" cy="49" r="2.6"/>
</svg>`;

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
        `<g class="bulb" style="--delay:${delay}">` +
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

function runsOn(day: Date): boolean {
  return isFixedRange(day, 12, 24, 12, 25);
}

function start(): () => void {
  const lights = createLayer("confetti-xmas-lights");
  lights.innerHTML = buildLightsSvg();

  const snowStage = createLayer("confetti-stage confetti-xmas-snow");
  const count = Math.min(40, Math.max(16, Math.floor(innerWidth / 34)));
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    flake.style.setProperty("--near", `${Math.random()}`);
    flake.style.setProperty("--start", `${Math.random() * -28}s`);
    snowStage.append(flake);
  }

  const cast = createLayer("confetti-cast confetti-xmas-cast");
  const deerWrap = document.createElement("div");
  deerWrap.className = "confetti-actor confetti-greeter deer-wrap";
  deerWrap.append(createSign("Merry Christmas!", "confetti-xmas-sign"));
  deerWrap.insertAdjacentHTML("beforeend", REINDEER_SVG);

  const treeWrap = document.createElement("div");
  treeWrap.className = "confetti-actor tree-wrap";
  treeWrap.innerHTML = TREE_SVG;

  cast.append(treeWrap, deerWrap);
  document.body.append(lights, snowStage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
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
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
