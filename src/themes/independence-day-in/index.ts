import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./independence-day-in.css?raw";

const TRICOLOR = ["#ff9933", "#138808", "#f59e0b", "#16a34a", "#1e3a8a"];

const RIBBON_SVG = `<svg viewBox="0 0 200 90" fill="none">
  <path d="M-8 10 Q 70 16, 150 -4" stroke="#ff9933" stroke-width="11" stroke-linecap="round" opacity="0.88"/>
  <path d="M-8 24 Q 65 32, 134 8" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" opacity="0.82"/>
  <path d="M-8 38 Q 60 46, 118 22" stroke="#138808" stroke-width="11" stroke-linecap="round" opacity="0.86"/>
</svg>`;

const PEACOCK_SVG = `<svg viewBox="0 0 92 84" fill="none">
  <g>
    <ellipse fill="#0d9488" cx="46" cy="40" rx="40" ry="30"/>
    <circle fill="#14b8a6" cx="22" cy="30" r="6"/><circle fill="#f59e0b" cx="22" cy="30" r="3"/><circle fill="#1e3a8a" cx="22" cy="30" r="1.4"/>
    <circle fill="#14b8a6" cx="34" cy="18" r="6"/><circle fill="#f59e0b" cx="34" cy="18" r="3"/><circle fill="#1e3a8a" cx="34" cy="18" r="1.4"/>
    <circle fill="#14b8a6" cx="46" cy="14" r="6"/><circle fill="#f59e0b" cx="46" cy="14" r="3"/><circle fill="#1e3a8a" cx="46" cy="14" r="1.4"/>
    <circle fill="#14b8a6" cx="58" cy="18" r="6"/><circle fill="#f59e0b" cx="58" cy="18" r="3"/><circle fill="#1e3a8a" cx="58" cy="18" r="1.4"/>
    <circle fill="#14b8a6" cx="70" cy="30" r="6"/><circle fill="#f59e0b" cx="70" cy="30" r="3"/><circle fill="#1e3a8a" cx="70" cy="30" r="1.4"/>
  </g>
  <path fill="#1d4ed8" d="M46 46c12 0 18 11 18 38H28c0-27 6-38 18-38z"/>
  <circle fill="#1d4ed8" cx="46" cy="38" r="13"/>
  <path d="M42 26l-3-8M46 25v-9M50 26l3-8" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round"/>
  <circle fill="#38bdf8" cx="39" cy="17" r="2.2"/><circle fill="#38bdf8" cx="46" cy="15" r="2.2"/><circle fill="#38bdf8" cx="53" cy="17" r="2.2"/>
  <path class="eyes" d="M41 37h0M51 37h0" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="46,40 42.5,45 49.5,45"/>
</svg>`;

const LOTUS_SVG = `<svg viewBox="0 0 76 58" fill="none">
  <ellipse fill="#15803d" cx="38" cy="52" rx="34" ry="7"/>
  <path fill="#f472b6" d="M38 48C22 48 10 38 12 24c10 4 18 12 26 24z"/>
  <path fill="#f472b6" d="M38 48C54 48 66 38 64 24c-10 4-18 12-26 24z"/>
  <path fill="#ec4899" d="M38 48C26 42 20 26 26 12c7 7 10 18 12 36z"/>
  <path fill="#ec4899" d="M38 48C50 42 56 26 50 12c-7 7-10 18-12 36z"/>
  <path fill="#fbcfe8" d="M38 48c-8-12-8-28 0-40 8 12 8 28 0 40z"/>
  <circle fill="#facc15" cx="38" cy="36" r="4"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 8, 15, 8, 15);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-ind");
  const cast = createLayer("confetti-cast confetti-ind-cast");

  const leftRibbon = document.createElement("div");
  leftRibbon.className = "ribbon-corner left";
  leftRibbon.innerHTML = RIBBON_SVG;

  const rightRibbon = document.createElement("div");
  rightRibbon.className = "ribbon-corner right";
  rightRibbon.innerHTML = RIBBON_SVG;

  stage.append(leftRibbon, rightRibbon);

  const count = Math.min(26, Math.max(12, Math.floor(innerWidth / 56)));
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.setProperty("--x", `${Math.random() * 100}%`);
    p.style.setProperty("--w", `${7 + Math.random() * 6}px`);
    p.style.setProperty("--h", `${9 + Math.random() * 6}px`);
    p.style.setProperty("--dur", `${12 + Math.random() * 11}s`);
    p.style.setProperty("--start", `${Math.random() * -20}s`);
    p.style.setProperty("--c", TRICOLOR[i % TRICOLOR.length]!);
    stage.append(p);
  }

  const peacockWrap = document.createElement("div");
  peacockWrap.className = "confetti-actor confetti-greeter peacock-wrap";
  peacockWrap.append(
    createSign("Happy Independence Day!", "confetti-ind-sign"),
  );
  peacockWrap.insertAdjacentHTML("beforeend", PEACOCK_SVG);

  const lotusWrap = document.createElement("div");
  lotusWrap.className = "confetti-actor lotus-wrap";
  lotusWrap.innerHTML = LOTUS_SVG;

  cast.append(lotusWrap, peacockWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
    stage.remove();
    cast.remove();
  };
}

export const independenceDayIn: Theme = {
  id: "independence-day-in",
  name: "Indian Independence Day",
  greeting: "Happy Independence Day!",
  when: "Aug 15",
  accent: "#ff9933",
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
