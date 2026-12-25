import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./valentine.css?raw";

const HEART_COLORS = ["#f43f5e", "#fb7185", "#fda4af", "#ec4899"];

function heartSvg(color: string): string {
  return `<svg viewBox="0 0 24 22" fill="none">
    <path fill="${color}" d="M12 20.5S2 14.2 2 7.4A5.4 5.4 0 0 1 12 4.5a5.4 5.4 0 0 1 10 2.9c0 6.8-10 13.1-10 13.1z"/>
  </svg>`;
}

const valSign = svgSignGroup({
  text: "Happy Valentine's Day!",
  bg: "#4c0519",
  border: "#fb7185",
  ink: "#ffe4e6",
  post: "#e11d48",
  rightX: -8,
  topAccent: (x, y) =>
    `<path fill="#f43f5e" d="M${x + 11} ${y + 3}s-5-3.2-5-6.5a2.7 2.7 0 0 1 5-1.4 2.7 2.7 0 0 1 5 1.4c0 3.3-5 6.5-5 6.5z"/>`,
});

// Four rounded Valentine friends: rosy lovebird, bunny (holding the wax-sealed
// Valentine card), blush-scarf kitten, and love-letter puppy.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <path fill="#f43f5e" d="M32 16s-6-3.8-6-7.8a3.2 3.2 0 0 1 6-1.7 3.2 3.2 0 0 1 6 1.7c0 4-6 7.8-6 7.8z"/>
  <path fill="#fb7185" d="M32 20c14 0 21 12 21 26v26H11V46c0-14 7-26 21-26z"/>
  <ellipse fill="#ffe4e6" cx="32" cy="52" rx="13" ry="15"/>
  <path class="eyes" d="M24 35h0M40 35h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#fb8a00" points="29,39 35,39 32,44"/>
</svg></b>
<b><svg viewBox="-4 -8 72 80" fill="none">
  ${valSign}
  <ellipse fill="#fce7f3" cx="22" cy="13" rx="6" ry="15" transform="rotate(-7 22 13)"/>
  <ellipse fill="#fbcfe8" cx="22" cy="14" rx="3" ry="9" transform="rotate(-7 22 14)"/>
  <ellipse fill="#fce7f3" cx="42" cy="13" rx="6" ry="15" transform="rotate(7 42 13)"/>
  <ellipse fill="#fbcfe8" cx="42" cy="14" rx="3" ry="9" transform="rotate(7 42 14)"/>
  <path fill="#fce7f3" d="M32 42c13 0 20 11 20 30H12c0-19 7-30 20-30z"/>
  <rect fill="#fce7f3" x="13" y="19" width="38" height="29" rx="14.5"/>
  <path d="M13 48 -6 45" stroke="#fce7f3" stroke-width="8" stroke-linecap="round"/>
  <circle fill="#fda4af" cx="20" cy="35" r="3.4" opacity="0.7"/>
  <circle fill="#fda4af" cx="44" cy="35" r="3.4" opacity="0.7"/>
  <path class="eyes" d="M24 31h0M40 31h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path fill="#e11d48" d="M32 64s-8-5-8-10a4.2 4.2 0 0 1 8-2.2 4.2 4.2 0 0 1 8 2.2c0 5-8 10-8 10z"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <polygon fill="#fff1f2" points="14,25 12,8 27,18"/>
  <polygon fill="#fff1f2" points="50,25 52,8 37,18"/>
  <polygon fill="#fda4af" points="16,22 15,13 24,18"/>
  <polygon fill="#fda4af" points="48,22 49,13 40,18"/>
  <path fill="#fff1f2" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#fff1f2" x="13" y="16" width="38" height="30" rx="15"/>
  <path class="eyes" d="M24 30h0M40 30h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f43f5e" points="32,33 29.5,36 34.5,36"/>
  <path d="M21 47h22M41 47v11" stroke="#f43f5e" stroke-width="8" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#d4a373" cx="12" cy="30" rx="8" ry="15" transform="rotate(12 12 30)"/>
  <ellipse fill="#d4a373" cx="52" cy="30" rx="8" ry="15" transform="rotate(-12 52 30)"/>
  <path fill="#f5ede3" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#f5ede3" x="13" y="13" width="38" height="32" rx="16"/>
  <path class="eyes" d="M24 28h0M40 28h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="34" rx="3.2" ry="2.4"/>
  <rect fill="#ffffff" stroke="#fb7185" stroke-width="2" x="20" y="50" width="24" height="16" rx="3"/>
  <path d="M21 51l11 8 11-8" stroke="#fb7185" stroke-width="2" stroke-linejoin="round"/>
  <circle fill="#e11d48" cx="32" cy="58" r="2.6"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-val");
  const cast = createLayer("confetti-cast");

  const count = Math.min(30, Math.max(14, Math.floor(innerWidth / 44)));
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.setProperty("--x", `${Math.random() * 100}%`);
    p.style.setProperty("--near", `${Math.random()}`);
    p.style.setProperty("--size", `${10 + Math.random() * 8}px`);
    p.style.setProperty("--start", `${Math.random() * -24}s`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 32}deg`);
    p.innerHTML = heartSvg(HEART_COLORS[i % HEART_COLORS.length]!);
    stage.append(p);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-val-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".confetti-scatter").length > 22) return;
      for (let k = 0; k < 2; k++) {
        const h = document.createElement("span");
        h.className = "confetti-scatter";
        h.style.setProperty("--x", `${x}px`);
        h.style.setProperty("--y", `${y}px`);
        h.style.setProperty("--size", `${11 + Math.random() * 6}px`);
        h.style.setProperty("--dx", `${(Math.random() - 0.5) * 84}px`);
        h.style.setProperty("--dy", `${-40 - Math.random() * 60}px`);
        h.style.setProperty("--rot", `${(Math.random() - 0.5) * 80}deg`);
        h.innerHTML = heartSvg(
          HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]!,
        );
        h.addEventListener("animationend", () => h.remove(), { once: true });
        stage.append(h);
      }
    },
  });

  return () => {
    stopDrift();
    stage.remove();
    cast.remove();
  };
}

export const valentine: Theme = {
  id: "valentine",
  name: "Valentine's Day",
  greeting: "Happy Valentine's Day!",
  when: "Feb 14",
  accent: "#f43f5e",
  runsOn: schedule.valentine,
  css: `${baseCss}\n${themeCss}`,
  start,
};
