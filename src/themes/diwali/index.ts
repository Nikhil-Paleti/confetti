import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./diwali.css?raw";

const TORAN_SVG = `<svg viewBox="0 0 210 66" fill="none">
  <path d="M-4 6 Q 62 42, 134 22 Q 174 12, 208 2" stroke="#15803d" stroke-width="3" fill="none"/>
  <g>
    <circle fill="#f97316" cx="18" cy="18" r="8"/><circle fill="#facc15" cx="38" cy="27" r="8"/>
    <circle fill="#f97316" cx="60" cy="31" r="8"/><circle fill="#facc15" cx="84" cy="31" r="8"/>
    <circle fill="#f97316" cx="108" cy="27" r="8"/><circle fill="#facc15" cx="132" cy="21" r="7.5"/>
    <circle fill="#f97316" cx="156" cy="14" r="7"/><circle fill="#facc15" cx="180" cy="8" r="6.5"/>
  </g>
  <g fill="#dc2626">
    <circle cx="60" cy="43" r="3.5"/><circle cx="108" cy="39" r="3.5"/><circle cx="156" cy="25" r="3"/>
  </g>
</svg>`;

const ELEPHANT_SVG = `<svg viewBox="0 0 76 78" fill="none">
  <ellipse fill="#94a3b8" cx="14" cy="35" rx="11" ry="15"/>
  <ellipse fill="#fda4af" cx="14" cy="36" rx="6" ry="9" opacity="0.65"/>
  <ellipse fill="#94a3b8" cx="62" cy="35" rx="11" ry="15"/>
  <ellipse fill="#fda4af" cx="62" cy="36" rx="6" ry="9" opacity="0.65"/>
  <path fill="#94a3b8" d="M38 46c14 0 21 11 21 32H17c0-21 7-32 21-32z"/>
  <circle fill="#94a3b8" cx="38" cy="31" r="18"/>
  <path d="M38 38c0 10 3 16 10 15" stroke="#94a3b8" stroke-width="9" stroke-linecap="round"/>
  <path d="M26 52q12 9 24 0" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/>
  <circle fill="#facc15" cx="38" cy="57" r="3"/>
  <path d="M38 19v5" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>
  <circle fill="#facc15" cx="38" cy="24" r="1.8"/>
  <path class="eyes" d="M29 30h0M47 30h0" stroke="#1d2433" stroke-width="4.2" stroke-linecap="round"/>
</svg>`;

const DIYAS_SVG = `<svg viewBox="0 0 112 62" fill="none">
  <g>
    <circle fill="#fbbf24" cx="28" cy="22" r="14" opacity="0.22"/>
    <path class="flame" fill="#f59e0b" d="M28 10c4 6 6 10 6 14a6 6 0 1 1-12 0c0-4 2-8 6-14z"/>
    <path class="flame" fill="#fef08a" d="M28 15c2 3.5 3.2 6 3.2 8.2a3.2 3.2 0 1 1-6.4 0c0-2.2 1.2-4.7 3.2-8.2z"/>
    <path fill="#b45309" d="M6 34h44c-3 14-12 22-22 22S9 48 6 34z"/>
    <path d="M12 40q16 6 32 0" stroke="#facc15" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <g>
    <circle fill="#fbbf24" cx="82" cy="26" r="13" opacity="0.22"/>
    <path class="flame" style="--fdelay:-0.6s" fill="#f97316" d="M82 14c3.6 5.4 5.4 9 5.4 12.6a5.4 5.4 0 1 1-10.8 0c0-3.6 1.8-7.2 5.4-12.6z"/>
    <path class="flame" style="--fdelay:-0.6s" fill="#fef08a" d="M82 18.5c1.8 3 2.8 5.2 2.8 7.2a2.8 2.8 0 1 1-5.6 0c0-2 1-4.2 2.8-7.2z"/>
    <path fill="#9a3412" d="M62 36h40c-2.8 13-11 20-20 20s-17.2-7-20-20z"/>
    <path d="M68 42q14 5.5 28 0" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
  </g>
</svg>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-diwali");
  const cast = createLayer("confetti-cast confetti-diwali-cast");

  const leftToran = document.createElement("div");
  leftToran.className = "toran left";
  leftToran.innerHTML = TORAN_SVG;

  const rightToran = document.createElement("div");
  rightToran.className = "toran right";
  rightToran.innerHTML = TORAN_SVG;

  stage.append(leftToran, rightToran);

  const count = Math.min(26, Math.max(12, Math.floor(innerWidth / 58)));
  for (let i = 0; i < count; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.setProperty("--x", `${Math.random() * 100}%`);
    spark.style.setProperty("--size", `${4 + Math.random() * 5}px`);
    spark.style.setProperty("--dur", `${11 + Math.random() * 10}s`);
    spark.style.setProperty("--start", `${Math.random() * -20}s`);
    stage.append(spark);
  }

  const elephantWrap = document.createElement("div");
  elephantWrap.className = "confetti-actor confetti-greeter elephant-wrap";
  elephantWrap.append(createSign("Happy Diwali!", "confetti-diwali-sign"));
  elephantWrap.insertAdjacentHTML("beforeend", ELEPHANT_SVG);

  const diyasWrap = document.createElement("div");
  diyasWrap.className = "confetti-actor diyas-wrap";
  diyasWrap.innerHTML = DIYAS_SVG;

  cast.append(diyasWrap, elephantWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
    stage.remove();
    cast.remove();
  };
}

export const diwali: Theme = {
  id: "diwali",
  name: "Diwali",
  greeting: "Happy Diwali!",
  when: "Oct–Nov (Lunar)",
  accent: "#f59e0b",
  runsOn: schedule.diwali,
  css: `${baseCss}\n${themeCss}`,
  start,
};
