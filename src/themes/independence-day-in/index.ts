import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./independence-day-in.css?raw";

const TRICOLOR = ["#ff9933", "#138808", "#f59e0b", "#16a34a", "#1e3a8a"];

const RIBBON_SVG = `<svg viewBox="0 0 200 84" fill="none">
  <path d="M-8 8 Q 70 14, 150 -4" stroke="#ff9933" stroke-width="9.5" stroke-linecap="round" opacity="0.88"/>
  <path d="M-8 20 Q 65 28, 134 6" stroke="#f8fafc" stroke-width="9" stroke-linecap="round" opacity="0.82"/>
  <path d="M-8 32 Q 60 40, 118 18" stroke="#138808" stroke-width="9.5" stroke-linecap="round" opacity="0.86"/>
</svg>`;

const indSign = svgSignGroup({
  text: "Happy Independence Day!",
  bg: "#f8fafc",
  border: "#1e3a8a",
  ink: "#1e3a8a",
  post: "#138808",
  rightX: -6,
  topAccent: (x, y, w) =>
    `<path d="M${x + 6} ${y + 1.5}h${w - 12}" stroke="#ff9933" stroke-width="3" stroke-linecap="round"/><path d="M${x + 6} ${y + 20.5}h${w - 12}" stroke="#138808" stroke-width="3" stroke-linecap="round"/>`,
});

// Four rounded Independence Day friends: royal peacock, tiger cub (holding the
// tricolor plaque), lotus-hat frog, and tricolor-scarf bear.
const characters = `
<b><svg viewBox="-12 -6 88 78" fill="none">
  <ellipse fill="#0d9488" cx="32" cy="34" rx="36" ry="26"/>
  <circle fill="#14b8a6" cx="10" cy="25" r="5.5"/><circle fill="#f59e0b" cx="10" cy="25" r="2.8"/><circle fill="#1e3a8a" cx="10" cy="25" r="1.3"/>
  <circle fill="#14b8a6" cx="21" cy="14" r="5.5"/><circle fill="#f59e0b" cx="21" cy="14" r="2.8"/><circle fill="#1e3a8a" cx="21" cy="14" r="1.3"/>
  <circle fill="#14b8a6" cx="32" cy="10" r="5.5"/><circle fill="#f59e0b" cx="32" cy="10" r="2.8"/><circle fill="#1e3a8a" cx="32" cy="10" r="1.3"/>
  <circle fill="#14b8a6" cx="43" cy="14" r="5.5"/><circle fill="#f59e0b" cx="43" cy="14" r="2.8"/><circle fill="#1e3a8a" cx="43" cy="14" r="1.3"/>
  <circle fill="#14b8a6" cx="54" cy="25" r="5.5"/><circle fill="#f59e0b" cx="54" cy="25" r="2.8"/><circle fill="#1e3a8a" cx="54" cy="25" r="1.3"/>
  <path fill="#1d4ed8" d="M32 40c11 0 17 11 17 32H15c0-21 6-32 17-32z"/>
  <circle fill="#1d4ed8" cx="32" cy="32" r="12.5"/>
  <path class="eyes" d="M27 31h0M37 31h0" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="32,34 28.5,39 35.5,39"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${indSign}
  <path d="M16 14h0M48 14h0" stroke="#f97316" stroke-width="14" stroke-linecap="round"/>
  <path fill="#f97316" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#f97316" x="10" y="8" width="44" height="35" rx="17"/>
  <path d="M26 11v6M32 10v7M38 11v6M12 25h6M46 25h6" stroke="#1d2433" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse fill="#fff7ed" cx="32" cy="33" rx="11" ry="8"/>
  <path d="M12 46 -6 44" stroke="#f97316" stroke-width="8.5" stroke-linecap="round"/>
  <path class="eyes" d="M22 26h0M42 26h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#1d2433" points="32,30 29,33.5 35,33.5"/>
  <path d="M20.5 46h23" stroke="#138808" stroke-width="8.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path fill="#f472b6" d="M32 22c-9 0-16-6-15-14 6 2 10 6 15 14z"/>
  <path fill="#f472b6" d="M32 22c9 0 16-6 15-14-6 2-10 6-15 14z"/>
  <path fill="#ec4899" d="M32 22c-5-7-5-14 0-20 5 6 5 13 0 20z"/>
  <circle fill="#22c55e" cx="21" cy="30" r="8"/>
  <circle fill="#22c55e" cx="43" cy="30" r="8"/>
  <path fill="#22c55e" d="M32 34c15 0 23 13 23 38H9c0-25 8-38 23-38z"/>
  <ellipse fill="#bbf7d0" cx="32" cy="56" rx="14" ry="13"/>
  <circle fill="#fff" cx="21" cy="30" r="4.5"/><circle fill="#fff" cx="43" cy="30" r="4.5"/>
  <path class="eyes" d="M21 30h0M43 30h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path d="M16 14h0M48 14h0" stroke="#cbdcf8" stroke-width="14" stroke-linecap="round"/>
  <path fill="#cbdcf8" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#cbdcf8" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#fff" cx="32" cy="32" rx="10" ry="8"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M30.5 29.5h3" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/>
  <path d="M20.5 44h23" stroke="#ff9933" stroke-width="5" stroke-linecap="round"/>
  <path d="M20.5 48.5h23" stroke="#138808" stroke-width="5" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-ind");
  const cast = createLayer("confetti-cast");

  const leftRibbon = document.createElement("div");
  leftRibbon.className = "ribbon-corner left";
  leftRibbon.innerHTML = RIBBON_SVG;

  const rightRibbon = document.createElement("div");
  rightRibbon.className = "ribbon-corner right";
  rightRibbon.innerHTML = RIBBON_SVG;
  stage.append(leftRibbon, rightRibbon);

  const count = Math.min(34, Math.max(16, Math.floor(innerWidth / 40)));
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = "petal";
    p.style.setProperty("--x", `${Math.random() * 100}%`);
    p.style.setProperty("--near", `${Math.random()}`);
    p.style.setProperty("--w", `${7 + Math.random() * 5}px`);
    p.style.setProperty("--h", `${9 + Math.random() * 5}px`);
    p.style.setProperty("--start", `${Math.random() * -22}s`);
    p.style.setProperty("--c", TRICOLOR[i % TRICOLOR.length]!);
    stage.append(p);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-ind-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".confetti-scatter").length > 24) return;
      for (let k = 0; k < 3; k++) {
        const bit = document.createElement("span");
        bit.className = "confetti-scatter";
        bit.style.setProperty("--x", `${x}px`);
        bit.style.setProperty("--y", `${y}px`);
        bit.style.setProperty("--size", `${8 + Math.random() * 5}px`);
        bit.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
        bit.style.setProperty("--dy", `${-34 - Math.random() * 56}px`);
        bit.style.setProperty("--rot", `${(Math.random() - 0.5) * 320}deg`);
        bit.style.setProperty(
          "--c",
          TRICOLOR[Math.floor(Math.random() * TRICOLOR.length)]!,
        );
        bit.addEventListener("animationend", () => bit.remove(), {
          once: true,
        });
        stage.append(bit);
      }
    },
  });

  return () => {
    stopDrift();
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
  runsOn: schedule.independenceDayIn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
