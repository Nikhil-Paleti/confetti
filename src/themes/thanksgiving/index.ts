import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./thanksgiving.css?raw";

const LEAF_COLORS = ["#dc2626", "#ea580c", "#d97706", "#ca8a04", "#b45309"];

function leafSvg(color: string): string {
  return `<svg viewBox="0 0 24 26" fill="none">
    <path fill="${color}" d="M12 2l2.5 5 5-2-2 5.5 4.5 2-4.5 3 1.5 4-5.5-1.5V24h-3v-6L5 19.5l1.5-4L2 12.5l4.5-2L4.5 5l5 2z"/>
  </svg>`;
}

const harvestSign = svgSignGroup({
  text: "Happy Thanksgiving!",
  bg: "#5c2b12",
  border: "#f59e0b",
  ink: "#fef3c7",
  post: "#92400e",
  rightX: -6,
  topAccent: (x, y) =>
    `<circle fill="#ef4444" cx="${x + 10}" cy="${y}" r="3.4"/><circle fill="#f59e0b" cx="${x + 15}" cy="${y - 1.5}" r="2.6"/>`,
});

// Four rounded autumn friends: turkey, squirrel (holding the harvest sign),
// scarf hedgehog, and cozy autumn fox.
const characters = `
<b><svg viewBox="-10 -4 84 76" fill="none">
  <ellipse fill="#dc2626" cx="13" cy="39" rx="10" ry="20" transform="rotate(-32 13 39)"/>
  <ellipse fill="#ea580c" cx="23" cy="30" rx="10" ry="22" transform="rotate(-14 23 30)"/>
  <ellipse fill="#f59e0b" cx="32" cy="27" rx="10" ry="22"/>
  <ellipse fill="#ea580c" cx="41" cy="30" rx="10" ry="22" transform="rotate(14 41 30)"/>
  <ellipse fill="#dc2626" cx="51" cy="39" rx="10" ry="20" transform="rotate(32 51 39)"/>
  <path fill="#7c3a14" d="M32 39c14 0 21 12 21 33H11c0-21 7-33 21-33z"/>
  <circle fill="#9a4a1c" cx="32" cy="35" r="14"/>
  <path class="eyes" d="M26 33h0M38 33h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path fill="#e9363d" d="M35 39c3 1 4 5 2 8-2 2-5 0-4-4z"/>
  <path fill="#fb8a00" d="M28 37h8q2 0 1 1.8l-3.8 4.4q-1.2 1.2-2.4 0L27 38.8Q26 37 28 37z"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${harvestSign}
  <path fill="#c2410c" d="M46 66c12-7 15-26 6-38-7-9-17-7-19 2-2 7 5 12 8 16 3 4-3 10-5 20z"/>
  <path fill="#ea580c" d="M30 40c13 0 19 11 19 32H11c0-21 6-32 19-32z"/>
  <ellipse fill="#fed7aa" cx="30" cy="57" rx="10" ry="13"/>
  <circle fill="#ea580c" cx="30" cy="28" r="15"/>
  <ellipse fill="#ea580c" cx="20" cy="14" rx="5" ry="7.5"/>
  <ellipse fill="#ea580c" cx="40" cy="14" rx="5" ry="7.5"/>
  <path class="eyes" d="M24 27h0M36 27h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="30" cy="32.5" rx="2.8" ry="2.1"/>
  <path d="M13 46 -5 44" stroke="#ea580c" stroke-width="8" stroke-linecap="round"/>
  <ellipse fill="#78350f" cx="30" cy="54" rx="6.5" ry="7.5"/>
  <path fill="#92400e" d="M22.5 50q7.5-5.5 15 0z"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path fill="#7c4a21" d="M32 12c16 0 25 14 25 36v24H7V48c0-22 9-36 25-36z"/>
  <path fill="#f5d9b8" d="M32 22c12 0 18 10 18 26v24H14V48c0-16 6-26 18-26z"/>
  <path d="M17 24h0M47 24h0" stroke="#a0673a" stroke-width="10" stroke-linecap="round"/>
  <path class="eyes" d="M24 35h0M40 35h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="40.5" rx="3.2" ry="2.4"/>
  <path d="M20 49h24M41 49v11" stroke="#dc2626" stroke-width="8.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="-3.5 -8 71 80" fill="none">
  <path fill="#ea580c" d="M42 70c-4-10 2-14 6-19q6 8 14 6-1 9-9 14-5 1-11-1zM30 40c12 0 18 12 18 32H12c0-20 6-32 18-32z"/>
  <path fill="#fff" d="M48 51c3-4 3-8 6-8 6 0 9 8 8 14q-8 2-14-6zM30 46c6 0 8 8 8 15s-3 11-8 11-8-4-8-11 2-15 8-15zM10 24h40v7q-7 11-20 11T10 31z"/>
  <path fill="#ea580c" d="M9 8q1-3 4-1.5L22 13q8-2 16 0l9-6.5Q50 5 51 8q4 14-1 23.5-12-4.5-20 5-8-9.5-20-5Q5 22 9 8z"/>
  <path class="eyes" d="M21 27h0M39 27h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="30" cy="36.5" rx="3" ry="2.4"/>
  <path d="M20 45h20M22 46v10" stroke="#eab308" stroke-width="8" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-tg");
  const cast = createLayer("confetti-cast");

  const count = Math.min(34, Math.max(16, Math.floor(innerWidth / 38)));
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement("span");
    leaf.className = "leaf";
    leaf.style.setProperty("--x", `${Math.random() * 100}%`);
    leaf.style.setProperty("--near", `${Math.random()}`);
    leaf.style.setProperty("--size", `${12 + Math.random() * 9}px`);
    leaf.style.setProperty("--start", `${Math.random() * -24}s`);
    leaf.style.setProperty("--spin", `${4.5 + Math.random() * 5}s`);
    leaf.innerHTML = leafSvg(LEAF_COLORS[i % LEAF_COLORS.length]!);
    stage.append(leaf);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-tg-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".confetti-scatter").length > 22) return;
      for (let k = 0; k < 2; k++) {
        const fly = document.createElement("span");
        fly.className = "confetti-scatter";
        fly.style.setProperty("--x", `${x}px`);
        fly.style.setProperty("--y", `${y}px`);
        fly.style.setProperty("--size", `${13 + Math.random() * 7}px`);
        fly.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
        fly.style.setProperty("--dy", `${-35 - Math.random() * 55}px`);
        fly.style.setProperty("--rot", `${(Math.random() - 0.5) * 320}deg`);
        fly.innerHTML = leafSvg(
          LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]!,
        );
        fly.addEventListener("animationend", () => fly.remove(), {
          once: true,
        });
        stage.append(fly);
      }
    },
  });

  return () => {
    stopDrift();
    stage.remove();
    cast.remove();
  };
}

export const thanksgiving: Theme = {
  id: "thanksgiving",
  name: "Thanksgiving",
  greeting: "Happy Thanksgiving!",
  when: "4th Thu of Nov",
  accent: "#d97706",
  runsOn: schedule.thanksgiving,
  css: `${baseCss}\n${themeCss}`,
  start,
};
