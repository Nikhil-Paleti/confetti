import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./spring.css?raw";

const PETAL_COLORS = ["#f9a8d4", "#fbcfe8", "#f472b6", "#fda4af"];

function petalSvg(color: string): string {
  return `<svg viewBox="0 0 18 22" fill="none">
    <path fill="${color}" d="M9 20C3 16 1 9 5 3c1.8 1.4 3 2.8 4 4.2 1-1.4 2.2-2.8 4-4.2 4 6 2 13-4 17z"/>
  </svg>`;
}

const BRANCH_SVG = `<svg viewBox="0 0 220 110" fill="none">
  <path d="M220 10C170 28 115 44 48 64M148 34c-18 16-34 32-52 50M116 44c-18-8-38-12-58-10" stroke="#855142" stroke-width="4.2" stroke-linecap="round"/>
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

const springSign = svgSignGroup({
  text: "Happy Spring!",
  bg: "#4a1c34",
  border: "#f9a8d4",
  ink: "#fce7f3",
  post: "#9d5b49",
  rightX: -8,
  topAccent: (x, y) =>
    `<circle fill="#f472b6" cx="${x + 9}" cy="${y}" r="4"/><circle fill="#fde047" cx="${x + 9}" cy="${y}" r="1.6"/>`,
});

// Four rounded spring friends: calico cat, meadow bunny (holding the sakura sign),
// leaf-hat frog, and shiba pup.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <polygon fill="#f5ede4" points="14,26 12,7 28,18"/>
  <polygon fill="#f5ede4" points="50,26 52,7 36,18"/>
  <polygon fill="#f9a8d4" points="16,22 15,12 24,18"/>
  <polygon fill="#f9a8d4" points="48,22 49,12 40,18"/>
  <path fill="#f5ede4" d="M32 42c14 0 21 11 21 30H11c0-19 7-30 21-30z"/>
  <rect fill="#f5ede4" x="12" y="16" width="40" height="31" rx="15.5"/>
  <path fill="#fb8a00" d="M14 22c4-5 11-6 15-4-3 6-9 10-15 10z"/>
  <path fill="#334155" d="M50 22c-4-5-9-6-13-4 3 6 7 9 13 9z"/>
  <path class="eyes" d="M23 32h0M41 32h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f472b6" points="32,35 29.5,38 34.5,38"/>
  <circle fill="#f472b6" cx="33" cy="15" r="4.2"/>
  <circle fill="#fde047" cx="33" cy="15" r="1.5"/>
  <path d="M21 47h22" stroke="#ff4f87" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b><svg viewBox="-4 -8 72 80" fill="none">
  ${springSign}
  <ellipse fill="#fce7f3" cx="22" cy="13" rx="6" ry="15" transform="rotate(-7 22 13)"/>
  <ellipse fill="#f9a8d4" cx="22" cy="14" rx="3" ry="9" transform="rotate(-7 22 14)"/>
  <ellipse fill="#fce7f3" cx="42" cy="13" rx="6" ry="15" transform="rotate(7 42 13)"/>
  <ellipse fill="#f9a8d4" cx="42" cy="14" rx="3" ry="9" transform="rotate(7 42 14)"/>
  <path fill="#fce7f3" d="M32 42c14 0 20 11 20 30H12c0-19 6-30 20-30z"/>
  <rect fill="#fce7f3" x="13" y="20" width="38" height="29" rx="14.5"/>
  <path d="M14 48 -6 45" stroke="#fce7f3" stroke-width="8" stroke-linecap="round"/>
  <circle fill="#fda4af" cx="20" cy="36" r="3.4" opacity="0.65"/>
  <circle fill="#fda4af" cx="44" cy="36" r="3.4" opacity="0.65"/>
  <path class="eyes" d="M24 32h0M40 32h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f472b6" points="32,35 29.5,38 34.5,38"/>
  <path d="M22 48h20" stroke="#119d58" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path fill="#15803d" d="M10 20c12-10 32-10 44 0-12 5-32 5-44 0z"/>
  <circle fill="#22c55e" cx="21" cy="30" r="8"/>
  <circle fill="#22c55e" cx="43" cy="30" r="8"/>
  <path fill="#22c55e" d="M32 34c15 0 23 13 23 38H9c0-25 8-38 23-38z"/>
  <ellipse fill="#bbf7d0" cx="32" cy="56" rx="14" ry="13"/>
  <circle fill="#fff" cx="21" cy="30" r="4.5"/>
  <circle fill="#fff" cx="43" cy="30" r="4.5"/>
  <path class="eyes" d="M21 30h0M43 30h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <path d="M24 44q8 4.5 16 0" stroke="#15803d" stroke-width="2.8" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <polygon fill="#fb8a00" points="14,24 12,7 27,16"/>
  <polygon fill="#fb8a00" points="50,24 52,7 37,16"/>
  <path fill="#fb8a00" d="M32 40c14 0 21 12 21 32H11c0-20 7-32 21-32z"/>
  <rect fill="#fb8a00" x="11" y="15" width="42" height="32" rx="16"/>
  <ellipse fill="#fff7ed" cx="32" cy="37" rx="14" ry="10"/>
  <ellipse fill="#fff7ed" cx="32" cy="58" rx="11" ry="13"/>
  <path class="eyes" d="M23 29h0M41 29h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="34.5" rx="3" ry="2.2"/>
  <path d="M21 47h22" stroke="#f472b6" stroke-width="8" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-spring");
  const cast = createLayer("confetti-cast");

  const branch = document.createElement("div");
  branch.className = "branch";
  branch.innerHTML = BRANCH_SVG;
  stage.append(branch);

  const count = Math.min(34, Math.max(16, Math.floor(innerWidth / 38)));
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.setProperty("--x", `${Math.random() * 105}%`);
    petal.style.setProperty("--near", `${Math.random()}`);
    petal.style.setProperty("--size", `${10 + Math.random() * 7}px`);
    petal.style.setProperty("--start", `${Math.random() * -24}s`);
    petal.style.setProperty("--wind", `${-50 - Math.random() * 80}px`);
    petal.style.setProperty("--spin", `${4 + Math.random() * 4}s`);
    petal.innerHTML = petalSvg(PETAL_COLORS[i % PETAL_COLORS.length]!);
    stage.append(petal);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-spring-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".confetti-scatter").length > 24) return;
      for (let k = 0; k < 2; k++) {
        const swirl = document.createElement("span");
        swirl.className = "confetti-scatter";
        swirl.style.setProperty("--x", `${x}px`);
        swirl.style.setProperty("--y", `${y}px`);
        swirl.style.setProperty("--size", `${11 + Math.random() * 6}px`);
        swirl.style.setProperty("--dx", `${(Math.random() - 0.5) * 95}px`);
        swirl.style.setProperty("--dy", `${-35 - Math.random() * 60}px`);
        swirl.style.setProperty("--rot", `${(Math.random() - 0.5) * 360}deg`);
        swirl.innerHTML = petalSvg(
          PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]!,
        );
        swirl.addEventListener("animationend", () => swirl.remove(), {
          once: true,
        });
        stage.append(swirl);
      }
    },
  });

  return () => {
    stopDrift();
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
  runsOn: schedule.spring,
  css: `${baseCss}\n${themeCss}`,
  start,
};
