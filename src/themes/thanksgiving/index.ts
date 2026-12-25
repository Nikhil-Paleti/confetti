import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { nthWeekdayOfMonth } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./thanksgiving.css?raw";

const LEAF_COLORS = ["#dc2626", "#ea580c", "#d97706", "#ca8a04", "#b45309"];

function leafSvg(color: string): string {
  return `<svg viewBox="0 0 24 26" fill="none">
    <path fill="${color}" d="M12 2l2.5 5 5-2-2 5.5 4.5 2-4.5 3 1.5 4-5.5-1.5V24h-3v-6L5 19.5l1.5-4L2 12.5l4.5-2L4.5 5l5 2z"/>
  </svg>`;
}

const TURKEY_SVG = `<svg viewBox="0 0 88 78" fill="none">
  <ellipse fill="#dc2626" cx="22" cy="40" rx="12" ry="22" transform="rotate(-32 22 40)"/>
  <ellipse fill="#ea580c" cx="34" cy="30" rx="12" ry="24" transform="rotate(-14 34 30)"/>
  <ellipse fill="#eab308" cx="44" cy="27" rx="12" ry="24"/>
  <ellipse fill="#ea580c" cx="54" cy="30" rx="12" ry="24" transform="rotate(14 54 30)"/>
  <ellipse fill="#dc2626" cx="66" cy="40" rx="12" ry="22" transform="rotate(32 66 40)"/>
  <ellipse fill="#78350f" cx="44" cy="56" rx="22" ry="20"/>
  <circle fill="#92400e" cx="44" cy="40" r="13"/>
  <path class="eyes" d="M39 38h0M49 38h0" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
  <path fill="#dc2626" d="M47 44c3 1 4 5 2 8-2 2-5 0-4-4z"/>
  <polygon fill="#f59e0b" points="44,41 40,46 48,46"/>
</svg>`;

const SQUIRREL_SVG = `<svg viewBox="0 0 74 74" fill="none">
  <path fill="#c2410c" d="M18 66C4 58 2 34 12 20c8-10 20-8 22 2 2 8-6 14-10 18-3 4 4 12 6 24z"/>
  <path fill="#ea580c" d="M44 44c12 0 18 10 18 28H26c0-18 6-28 18-28z"/>
  <circle fill="#ea580c" cx="44" cy="32" r="14"/>
  <ellipse fill="#ea580c" cx="35" cy="18" rx="4.5" ry="7"/>
  <ellipse fill="#ea580c" cx="53" cy="18" rx="4.5" ry="7"/>
  <path class="eyes" d="M39 31h0M49 31h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <ellipse fill="#78350f" cx="44" cy="56" rx="7" ry="8"/>
  <path fill="#92400e" d="M36 52q8-6 16 0z"/>
</svg>`;

function runsOn(day: Date): boolean {
  if (day.getMonth() + 1 !== 11) return false;
  const thu = nthWeekdayOfMonth(day.getFullYear(), 11, 4, 4);
  const d = day.getDate();
  return d === thu || d === thu + 1;
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-thanksgiving");
  const cast = createLayer("confetti-cast confetti-thanksgiving-cast");

  const count = Math.min(26, Math.max(12, Math.floor(innerWidth / 56)));
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement("div");
    leaf.className = "leaf";
    leaf.style.setProperty("--x", `${Math.random() * 100}%`);
    leaf.style.setProperty("--size", `${14 + Math.random() * 10}px`);
    leaf.style.setProperty(
      "--alpha",
      `${(0.55 + Math.random() * 0.35).toFixed(2)}`,
    );
    leaf.style.setProperty("--dur", `${13 + Math.random() * 11}s`);
    leaf.style.setProperty("--start", `${Math.random() * -22}s`);
    leaf.style.setProperty("--spin", `${5 + Math.random() * 5}s`);
    leaf.innerHTML = leafSvg(LEAF_COLORS[i % LEAF_COLORS.length]!);
    stage.append(leaf);
  }

  const turkeyWrap = document.createElement("div");
  turkeyWrap.className = "confetti-actor confetti-greeter turkey-wrap";
  turkeyWrap.append(
    createSign("Happy Thanksgiving!", "confetti-thanksgiving-sign"),
  );
  turkeyWrap.insertAdjacentHTML("beforeend", TURKEY_SVG);

  const squirrelWrap = document.createElement("div");
  squirrelWrap.className = "confetti-actor squirrel-wrap";
  squirrelWrap.innerHTML = SQUIRREL_SVG;

  cast.append(squirrelWrap, turkeyWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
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
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
