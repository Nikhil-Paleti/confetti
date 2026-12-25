import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./lunar-new-year.css?raw";

const LANTERN_SVG = `<svg viewBox="0 0 56 92" fill="none">
  <line x1="28" y1="0" x2="28" y2="14" stroke="#ca8a04" stroke-width="2.4"/>
  <rect fill="#eab308" x="18" y="13" width="20" height="5" rx="2"/>
  <ellipse fill="#dc2626" cx="28" cy="39" rx="22" ry="22"/>
  <ellipse stroke="#f59e0b" stroke-width="1.4" cx="28" cy="39" rx="13" ry="21.5" opacity="0.7"/>
  <line x1="28" y1="18" x2="28" y2="60" stroke="#f59e0b" stroke-width="1.4" opacity="0.7"/>
  <rect fill="#eab308" x="19" y="59" width="18" height="5" rx="2"/>
  <path d="M28 64v14M24 68l-2 15M32 68l2 15" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/>
  <circle fill="#fde047" cx="28" cy="68" r="2.6"/>
</svg>`;

const DRAGON_SVG = `<svg viewBox="0 0 76 78" fill="none">
  <path d="M20 18l-6-10M56 18l6-10" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
  <path fill="#f59e0b" d="M12 31c-6-4-7-11-1-13 5-2 9 4 9 9zM64 31c6-4 7-11 1-13-5-2-9 4-9 9z"/>
  <path fill="#dc2626" d="M38 46c15 0 22 11 22 32H16c0-21 7-32 22-32z"/>
  <ellipse fill="#fef08a" cx="38" cy="62" rx="11" ry="13"/>
  <path d="M29 58h18M29 65h18" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
  <rect fill="#dc2626" x="14" y="16" width="48" height="34" rx="17"/>
  <rect fill="#ef4444" x="20" y="32" width="36" height="17" rx="8.5"/>
  <circle fill="#fef08a" cx="26" cy="29" r="5"/>
  <circle fill="#fef08a" cx="50" cy="29" r="5"/>
  <path class="eyes" d="M26 29h0M50 29h0" stroke="#1d2433" stroke-width="4.2" stroke-linecap="round"/>
  <circle fill="#991b1b" cx="33" cy="40" r="2.2"/>
  <circle fill="#991b1b" cx="43" cy="40" r="2.2"/>
  <path d="M10 38c3 2 6 1 9-1M66 38c-3 2-6 1-9-1" stroke="#eab308" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

const COIN_ENVELOPE_SVG = `<svg viewBox="0 0 64 74" fill="none">
  <rect fill="#dc2626" x="12" y="18" width="40" height="54" rx="6"/>
  <path fill="#b91c1c" d="M12 22l20 14 20-14v-2a4 4 0 0 0-4-4H16a4 4 0 0 0-4 4z"/>
  <circle fill="#facc15" cx="32" cy="37" r="10"/>
  <rect fill="#b91c1c" x="28.5" y="33.5" width="7" height="7" rx="1"/>
  <path d="M20 56h24" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
</svg>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-lny");
  const cast = createLayer("confetti-cast confetti-lny-cast");

  const lanterns = [
    { cls: "l1", dur: "4.6s", delay: "-0.4s" },
    { cls: "l2", dur: "3.8s", delay: "-1.9s" },
    { cls: "r1", dur: "4.3s", delay: "-1.2s" },
    { cls: "r2", dur: "3.6s", delay: "-2.7s" },
  ];
  for (const l of lanterns) {
    const el = document.createElement("div");
    el.className = `lantern ${l.cls}`;
    el.style.setProperty("--dur", l.dur);
    el.style.setProperty("--delay", l.delay);
    el.innerHTML = LANTERN_SVG;
    stage.append(el);
  }

  const emberCount = Math.min(24, Math.max(12, Math.floor(innerWidth / 64)));
  for (let i = 0; i < emberCount; i++) {
    const ember = document.createElement("span");
    ember.className = "ember";
    ember.style.setProperty("--x", `${Math.random() * 100}%`);
    ember.style.setProperty("--size", `${4 + Math.random() * 5}px`);
    ember.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
    ember.style.setProperty("--start", `${Math.random() * -20}s`);
    stage.append(ember);
  }

  const dragonWrap = document.createElement("div");
  dragonWrap.className = "confetti-actor confetti-greeter dragon-wrap";
  dragonWrap.append(createSign("Happy Lunar New Year!", "confetti-lny-sign"));
  dragonWrap.insertAdjacentHTML("beforeend", DRAGON_SVG);

  const coinWrap = document.createElement("div");
  coinWrap.className = "confetti-actor coin-wrap";
  coinWrap.innerHTML = COIN_ENVELOPE_SVG;

  cast.append(coinWrap, dragonWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
    stage.remove();
    cast.remove();
  };
}

export const lunarNewYear: Theme = {
  id: "lunar-new-year",
  name: "Lunar New Year",
  greeting: "Happy Lunar New Year!",
  when: "Jan–Feb (Lunar)",
  accent: "#dc2626",
  runsOn: schedule.lunarNewYear,
  css: `${baseCss}\n${themeCss}`,
  start,
};
