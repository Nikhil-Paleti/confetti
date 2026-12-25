import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import themeCss from "./halloween.css?raw";

const MOON_SVG = `<svg viewBox="0 0 56 56" fill="none">
  <path fill="#fbbf24" d="M36 8a20 20 0 1 0 14 34A16 16 0 1 1 36 8z"/>
  <circle fill="#fef08a" cx="44" cy="14" r="2"/>
  <circle fill="#fef08a" cx="50" cy="24" r="1.4"/>
</svg>`;

const BAT_SVG = `<svg viewBox="0 0 44 20" fill="none">
  <path fill="light-dark(#312e81, #c4b5fd)" d="M22 14c-4-4-8-2-12 2-1-6-5-9-10-10 4-4 11-4 17 1l2-4 3 3 3-3 2 4c6-5 13-5 17-1-5 1-9 4-10 10-4-4-8-6-12-2z"/>
</svg>`;

const GHOST_SVG = `<svg viewBox="0 0 66 78" fill="none">
  <path fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" d="M33 8C19 8 11 18 11 33v37l7-6 7 6 8-6 8 6 7-6 7 6V33C55 18 47 8 33 8z"/>
  <path class="eyes" d="M25 32h0M41 32h0" stroke="#1e1b4b" stroke-width="5.2" stroke-linecap="round"/>
  <ellipse fill="#fda4af" cx="19" cy="39" rx="3.2" ry="2" opacity="0.7"/>
  <ellipse fill="#fda4af" cx="47" cy="39" rx="3.2" ry="2" opacity="0.7"/>
  <ellipse fill="#1e1b4b" cx="33" cy="42" rx="3.6" ry="4.4"/>
</svg>`;

const PUMPKIN_CAT_SVG = `<svg viewBox="0 0 92 74" fill="none">
  <polygon fill="#1e1b4b" points="54,28 52,12 64,22"/>
  <polygon fill="#1e1b4b" points="78,28 80,12 68,22"/>
  <circle fill="#1e1b4b" cx="66" cy="34" r="14"/>
  <path fill="#1e1b4b" d="M66 44c11 0 17 10 17 28H49c0-18 6-28 17-28z"/>
  <path class="eyes" d="M60 33h0M72 33h0" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
  <path d="M26 26c0-6 4-10 8-10" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
  <ellipse fill="#ea580c" cx="28" cy="49" rx="24" ry="21"/>
  <ellipse fill="#f97316" cx="28" cy="49" rx="14" ry="21"/>
  <polygon fill="#fef08a" points="18,45 23,39 25,46"/>
  <polygon fill="#fef08a" points="38,45 33,39 31,46"/>
  <path fill="#fef08a" d="M16 54q12 9 24 0l-3 5-5-3-4 4-4-4-5 3z"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 10, 25, 10, 31);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-halloween");
  const cast = createLayer("confetti-cast confetti-halloween-cast");

  const moon = document.createElement("div");
  moon.className = "moon";
  moon.innerHTML = MOON_SVG;
  stage.append(moon);

  const batCount = 6;
  for (let i = 0; i < batCount; i++) {
    const bat = document.createElement("div");
    bat.className = "bat";
    bat.style.setProperty("--y", `${7 + (i % 4) * 7}%`);
    bat.style.setProperty("--size", `${22 + (i % 3) * 8}px`);
    bat.style.setProperty("--dur", `${14 + i * 2.5}s`);
    bat.style.setProperty("--start", `${-2 - i * 3.1}s`);
    bat.innerHTML = BAT_SVG;
    stage.append(bat);
  }

  const ghostWrap = document.createElement("div");
  ghostWrap.className = "confetti-actor confetti-greeter ghost-wrap";
  ghostWrap.append(createSign("Happy Halloween!", "confetti-halloween-sign"));
  ghostWrap.insertAdjacentHTML("beforeend", GHOST_SVG);

  const pumpkinWrap = document.createElement("div");
  pumpkinWrap.className = "confetti-actor pumpkin-wrap";
  pumpkinWrap.innerHTML = PUMPKIN_CAT_SVG;

  cast.append(pumpkinWrap, ghostWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));
  return () => {
    stopDuck();
    stage.remove();
    cast.remove();
  };
}

export const halloween: Theme = {
  id: "halloween",
  name: "Halloween",
  greeting: "Happy Halloween!",
  when: "Oct 25 – Oct 31",
  accent: "#f97316",
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
