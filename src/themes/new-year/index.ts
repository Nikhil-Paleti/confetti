import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { startFireworks } from "../shared/fireworks";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./new-year.css?raw";

const PALETTE = ["#f59e0b", "#ec4899", "#38bdf8", "#a78bfa", "#fbbf24"];

const nySign = svgSignGroup({
  text: "Happy New Year!",
  bg: "#1b2342",
  border: "#eab308",
  ink: "#fef08a",
  post: "#ca8a04",
  rightX: -12,
  topAccent: (x, y, w) =>
    `<circle fill="#fde047" cx="${x + 9}" cy="${y}" r="2.8"/><circle fill="#38bdf8" cx="${x + w - 9}" cy="${y}" r="2.8"/>`,
});

// Four rounded New Year friends: party-hat polar bear, party-hat penguin
// (holding the starry gold banner), celebration owl, and party-hat fox.
const characters = `
<b><svg viewBox="0 -8 64 80" fill="none">
  <polygon fill="#f59e0b" points="32,-6 21,11 43,11"/>
  <circle fill="#ec4899" cx="32" cy="-5" r="3.4"/>
  <path d="M16 14h0M48 14h0" stroke="#cbdcf8" stroke-width="14" stroke-linecap="round"/>
  <path fill="#cbdcf8" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#cbdcf8" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#fff" cx="32" cy="32" rx="10" ry="8"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M30.5 29.5h3" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/>
  <path d="M23 47l9 4 9-4" stroke="#eab308" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg></b>
<b><svg viewBox="-6 -14 76 86" fill="none">
  ${nySign}
  <polygon fill="#a78bfa" points="32,-11 21,9 43,9"/>
  <circle fill="#fde047" cx="32" cy="-10" r="3.5"/>
  <path d="M11 41 -4 45M53 41l4 12" stroke="#1f58cc" stroke-width="11" stroke-linecap="round"/>
  <path fill="#2f74fa" d="M32 8c13 0 21 9 21 23v21c0 13-8 20-21 20s-21-7-21-20V31C11 17 19 8 32 8z"/>
  <path fill="#fff" d="M32 25c3-5 14-5 14 5 0 5-2 7-2 13v9c0 10-5 14-12 14s-12-4-12-14v-9c0-6-2-8-2-13 0-10 11-10 14-5z"/>
  <path class="eyes" d="M25 29h0M39 29h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#fb8a00" d="M28 33h8q2 0 1 1.6l-3.8 4.4q-1.2 1.2-2.4 0L27 34.6Q26 33 28 33z"/>
</svg></b>
<b class="left"><svg viewBox="0 -6 64 78" fill="none">
  <polygon fill="#38bdf8" points="32,-4 22,13 42,13"/>
  <circle fill="#fde047" cx="32" cy="-3" r="3"/>
  <path fill="#475569" d="M32 13c13 0 20 11 20 27v32H12V40c0-16 7-27 20-27z"/>
  <ellipse fill="#e2e8f0" cx="32" cy="52" rx="13" ry="15"/>
  <circle fill="#fff" cx="24" cy="30" r="8"/>
  <circle fill="#fff" cx="40" cy="30" r="8"/>
  <path class="eyes" d="M24 30h0M40 30h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="32,33 28,39 36,39"/>
</svg></b>
<b class="left"><svg viewBox="-3.5 -6 71 78" fill="none">
  <polygon fill="#ec4899" points="30,-5 22,10 38,10"/>
  <circle fill="#fde047" cx="30" cy="-4" r="2.8"/>
  <path fill="#fb8a00" d="M42 70c-4-10 2-14 6-19q6 8 14 6-1 9-9 14-5 1-11-1zM30 40c12 0 18 12 18 32H12c0-20 6-32 18-32z"/>
  <path fill="#fff" d="M48 51c3-4 3-8 6-8 6 0 9 8 8 14q-8 2-14-6zM30 46c6 0 8 8 8 15s-3 11-8 11-8-4-8-11 2-15 8-15zM10 24h40v7q-7 11-20 11T10 31z"/>
  <path fill="#fb8a00" d="M9 8q1-3 4-1.5L22 13q8-2 16 0l9-6.5Q50 5 51 8q4 14-1 23.5-12-4.5-20 5-8-9.5-20-5Q5 22 9 8z"/>
  <path class="eyes" d="M21 27h0M39 27h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="30" cy="36.5" rx="3" ry="2.4"/>
  <path d="M20 45h20M22 46v10" stroke="#eab308" stroke-width="8" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-ny");
  const cast = createLayer("confetti-cast");

  const count = Math.min(34, Math.max(16, Math.floor(innerWidth / 40)));
  for (let i = 0; i < count; i++) {
    const r = document.createElement("i");
    r.className = "ribbon";
    r.style.setProperty("--x", `${Math.random() * 100}%`);
    r.style.setProperty("--near", `${Math.random()}`);
    r.style.setProperty("--w", `${5 + Math.random() * 4}px`);
    r.style.setProperty("--h", `${9 + Math.random() * 6}px`);
    r.style.setProperty("--start", `${Math.random() * -20}s`);
    r.style.setProperty("--c", PALETTE[i % PALETTE.length]!);
    stage.append(r);
  }

  const fw = startFireworks({ colors: PALETTE, intervalMs: 2200 });
  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, fw.canvas, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-ny-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".confetti-scatter").length > 26) return;
      for (let k = 0; k < 3; k++) {
        const bit = document.createElement("span");
        bit.className = "confetti-scatter";
        bit.style.setProperty("--x", `${x}px`);
        bit.style.setProperty("--y", `${y}px`);
        bit.style.setProperty("--size", `${6 + Math.random() * 5}px`);
        bit.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
        bit.style.setProperty("--dy", `${-35 - Math.random() * 65}px`);
        bit.style.setProperty("--rot", `${(Math.random() - 0.5) * 360}deg`);
        bit.style.setProperty(
          "--c",
          PALETTE[Math.floor(Math.random() * PALETTE.length)]!,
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
    fw.stop();
    stage.remove();
    cast.remove();
  };
}

export const newYear: Theme = {
  id: "new-year",
  name: "New Year",
  greeting: "Happy New Year!",
  when: "Dec 31 – Jan 2",
  accent: "#eab308",
  runsOn: schedule.newYear,
  css: `${baseCss}\n${themeCss}`,
  start,
};
