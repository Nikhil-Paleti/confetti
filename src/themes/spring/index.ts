import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./spring.css?raw";

const PETAL_COLORS = ["#fbcfe8", "#f9a8d4", "#f472b6", "#fce7f3"];

function petalSvg(color: string): string {
  return `<svg viewBox="0 0 18 22" fill="none">
    <path fill="${color}" d="M9 20C3 16 1 9 5 3c1.8 1.4 3 2.8 4 4.2 1-1.4 2.2-2.8 4-4.2 4 6 2 13-4 17z"/>
  </svg>`;
}

const BRANCH_SVG = `<svg viewBox="0 0 220 110" fill="none">
  <path d="M220 10C170 28 115 44 48 64M148 34c-18 16-34 32-52 50M116 44c-18-8-38-12-58-10" stroke="#7c4a3a" stroke-width="4.5" stroke-linecap="round"/>
  <g fill="#f9a8d4">
    <circle cx="52" cy="63" r="9"/><circle cx="102" cy="80" r="8"/><circle cx="154" cy="32" r="10"/>
    <circle cx="66" cy="34" r="7.5"/><circle cx="122" cy="46" r="8.5"/><circle cx="186" cy="22" r="9"/>
  </g>
  <g fill="#fce7f3">
    <circle cx="52" cy="63" r="4"/><circle cx="102" cy="80" r="3.5"/><circle cx="154" cy="32" r="4.5"/>
    <circle cx="66" cy="34" r="3.2"/><circle cx="122" cy="46" r="3.8"/><circle cx="186" cy="22" r="4"/>
  </g>
  <g fill="#fbbf24">
    <circle cx="52" cy="63" r="1.8"/><circle cx="102" cy="80" r="1.6"/><circle cx="154" cy="32" r="2"/>
  </g>
</svg>`;

const CAT_SVG = `<svg viewBox="0 0 68 76" fill="none">
  <polygon fill="#f5ede4" points="16,28 14,8 30,20"/>
  <polygon fill="#f5ede4" points="52,28 54,8 38,20"/>
  <polygon fill="#f9a8d4" points="18,24 17,13 26,20"/>
  <polygon fill="#f9a8d4" points="50,24 51,13 42,20"/>
  <path fill="#f5ede4" d="M34 45c14 0 21 11 21 31H13c0-20 7-31 21-31z"/>
  <rect fill="#f5ede4" x="14" y="18" width="40" height="32" rx="16"/>
  <path fill="#f59e0b" d="M16 24c4-6 12-7 16-5-3 6-10 11-16 11z"/>
  <path fill="#334155" d="M52 24c-4-6-10-7-14-5 3 6 8 10 14 10z"/>
  <path class="eyes" d="M25 34h0M43 34h0" stroke="#1d2433" stroke-width="4.2" stroke-linecap="round"/>
  <polygon fill="#f472b6" points="34,37 31.5,40 36.5,40"/>
  <path d="M10 37h7M11 41h6M51 37h7M51 41h6" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/>
  <circle fill="#f472b6" cx="35" cy="17" r="4.2"/>
  <circle fill="#fde047" cx="35" cy="17" r="1.5"/>
</svg>`;

const FROG_TULIP_SVG = `<svg viewBox="0 0 70 72" fill="none">
  <path d="M54 68V34" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/>
  <path fill="#f43f5e" d="M44 26c0-9 10-12 10-12s10 3 10 12c0 7-4.5 11-10 11s-10-4-10-11z"/>
  <circle fill="#22c55e" cx="20" cy="36" r="7"/>
  <circle fill="#22c55e" cx="38" cy="36" r="7"/>
  <ellipse fill="#22c55e" cx="29" cy="54" rx="20" ry="18"/>
  <ellipse fill="#bbf7d0" cx="29" cy="60" rx="12" ry="10"/>
  <circle fill="#fff" cx="20" cy="36" r="4"/>
  <circle fill="#fff" cx="38" cy="36" r="4"/>
  <path class="eyes" d="M20 36h0M38 36h0" stroke="#1d2433" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M22 48q7 4 14 0" stroke="#15803d" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 3, 20, 4, 10);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-spring");
  const cast = createLayer("confetti-cast confetti-spring-cast");

  const branch = document.createElement("div");
  branch.className = "branch";
  branch.innerHTML = BRANCH_SVG;
  stage.append(branch);

  const count = Math.min(28, Math.max(12, Math.floor(innerWidth / 54)));
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.setProperty("--x", `${Math.random() * 105}%`);
    petal.style.setProperty("--size", `${10 + Math.random() * 8}px`);
    petal.style.setProperty(
      "--alpha",
      `${(0.55 + Math.random() * 0.35).toFixed(2)}`,
    );
    petal.style.setProperty("--dur", `${14 + Math.random() * 12}s`);
    petal.style.setProperty("--start", `${Math.random() * -24}s`);
    petal.style.setProperty("--wind", `${-60 - Math.random() * 90}px`);
    petal.style.setProperty("--spin", `${4 + Math.random() * 4}s`);
    petal.innerHTML = petalSvg(PETAL_COLORS[i % PETAL_COLORS.length]!);
    stage.append(petal);
  }

  const catWrap = document.createElement("div");
  catWrap.className = "confetti-actor confetti-greeter cat-wrap";
  catWrap.append(createSign("Happy Spring!", "confetti-spring-sign"));
  catWrap.insertAdjacentHTML("beforeend", CAT_SVG);

  const frogWrap = document.createElement("div");
  frogWrap.className = "confetti-actor frog-wrap";
  frogWrap.innerHTML = FROG_TULIP_SVG;

  cast.append(frogWrap, catWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
    stage.remove();
    cast.remove();
  };
}

export const spring: Theme = {
  id: "spring",
  name: "Spring & Cherry Blossoms",
  greeting: "Happy Spring!",
  when: "Mar 20 – Apr 10",
  accent: "#f472b6",
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
