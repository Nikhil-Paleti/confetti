import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./holi.css?raw";

const GULAL = ["#ec4899", "#f59e0b", "#14b8a6", "#a855f7", "#f97316"];

const holiSign = svgSignGroup({
  text: "Happy Holi!",
  bg: "#2b1636",
  border: "#ec4899",
  ink: "#fef08a",
  post: "#00a5c6",
  rightX: -8,
  topAccent: (x, y, w) =>
    `<circle fill="#14b8a6" cx="${x + 12}" cy="${y}" r="3.4"/><circle fill="#f59e0b" cx="${x + w - 12}" cy="${y}" r="3.4"/>`,
});

// Four rounded color-splashed friends: puppy, monkey (holding the Holi sign),
// rainbow-eared bunny, and turmeric-splashed kitten.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#ec4899" cx="12" cy="30" rx="8" ry="15" transform="rotate(12 12 30)"/>
  <ellipse fill="#14b8a6" cx="52" cy="30" rx="8" ry="15" transform="rotate(-12 52 30)"/>
  <path fill="#f5ede3" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#f5ede3" x="13" y="13" width="38" height="32" rx="16"/>
  <circle fill="#facc15" cx="20" cy="22" r="5" opacity="0.78"/>
  <circle fill="#a855f7" cx="44" cy="37" r="4.5" opacity="0.72"/>
  <circle fill="#f97316" cx="24" cy="57" r="5.5" opacity="0.72"/>
  <path class="eyes" d="M24 28h0M40 28h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="34" rx="3.2" ry="2.4"/>
  <path d="M21 47h22" stroke="#ec4899" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${holiSign}
  <circle fill="#a0673a" cx="12" cy="27" r="7.5"/>
  <circle fill="#a0673a" cx="52" cy="27" r="7.5"/>
  <circle fill="#fde68a" cx="12" cy="27" r="3.8"/>
  <circle fill="#fde68a" cx="52" cy="27" r="3.8"/>
  <path fill="#a0673a" d="M32 42c13 0 20 11 20 30H12c0-19 7-30 20-30z"/>
  <rect fill="#a0673a" x="13" y="14" width="38" height="32" rx="16"/>
  <ellipse fill="#f7dec0" cx="32" cy="33" rx="14" ry="11"/>
  <circle fill="#ec4899" cx="22" cy="21" r="4.2" opacity="0.8"/>
  <circle fill="#14b8a6" cx="43" cy="22" r="4" opacity="0.8"/>
  <path d="M13 48 -6 45" stroke="#a0673a" stroke-width="8" stroke-linecap="round"/>
  <path class="eyes" d="M25 29h0M39 29h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M28 37q4 3 8 0" stroke="#1d2433" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M22 48h20" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#a855f7" cx="22" cy="14" rx="6" ry="14" transform="rotate(-7 22 14)"/>
  <ellipse fill="#14b8a6" cx="42" cy="14" rx="6" ry="14" transform="rotate(7 42 14)"/>
  <path fill="#fff7ed" d="M32 42c13 0 20 11 20 30H12c0-19 7-30 20-30z"/>
  <rect fill="#fff7ed" x="13" y="19" width="38" height="29" rx="14.5"/>
  <circle fill="#f472b6" cx="43" cy="33" r="4.5" opacity="0.72"/>
  <circle fill="#facc15" cx="20" cy="56" r="5" opacity="0.75"/>
  <path class="eyes" d="M24 31h0M40 31h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#ec4899" points="32,34 29.5,37 34.5,37"/>
  <path d="M21 47h22" stroke="#14b8a6" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <polygon fill="#f5ede3" points="14,25 12,8 27,18"/>
  <polygon fill="#f5ede3" points="50,25 52,8 37,18"/>
  <polygon fill="#f97316" points="16,22 15,13 24,18"/>
  <polygon fill="#ec4899" points="48,22 49,13 40,18"/>
  <path fill="#f5ede3" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#f5ede3" x="13" y="16" width="38" height="30" rx="15"/>
  <circle fill="#f59e0b" cx="42" cy="24" r="5" opacity="0.78"/>
  <circle fill="#00a5c6" cx="22" cy="38" r="4.5" opacity="0.7"/>
  <path class="eyes" d="M24 30h0M40 30h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f472b6" points="32,33 29.5,36 34.5,36"/>
  <path d="M21 47h22" stroke="#a855f7" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-holi");
  const cast = createLayer("confetti-cast");

  const count = Math.min(44, Math.max(20, Math.floor(innerWidth / 30)));
  for (let i = 0; i < count; i++) {
    const mote = document.createElement("i");
    mote.className = "mote";
    mote.style.setProperty("--x", `${Math.random() * 100}%`);
    mote.style.setProperty("--near", `${Math.random()}`);
    mote.style.setProperty("--start", `${Math.random() * -24}s`);
    mote.style.setProperty("--c", GULAL[i % GULAL.length]!);
    stage.append(mote);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-holi-fall",
    onBrush: (x, y, spot) => {
      if (stage.querySelectorAll(".puff").length > 20) return;
      const color =
        GULAL[Math.floor((spot / 64) * GULAL.length) % GULAL.length]!;
      for (let k = 0; k < 2; k++) {
        const puff = document.createElement("span");
        puff.className = "puff";
        puff.style.setProperty("--x", `${x}px`);
        puff.style.setProperty("--y", `${y}px`);
        puff.style.setProperty("--size", `${48 + Math.random() * 34}px`);
        puff.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
        puff.style.setProperty("--dy", `${-24 - Math.random() * 44}px`);
        puff.style.setProperty("--c", color);
        puff.addEventListener("animationend", () => puff.remove(), {
          once: true,
        });
        stage.append(puff);
      }
    },
  });

  return () => {
    stopDrift();
    stage.remove();
    cast.remove();
  };
}

export const holi: Theme = {
  id: "holi",
  name: "Holi",
  greeting: "Happy Holi!",
  when: "Feb–Mar (Lunar)",
  accent: "#ec4899",
  runsOn: schedule.holi,
  css: `${baseCss}\n${themeCss}`,
  start,
};
