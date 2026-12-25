import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign, prefersReducedMotion } from "../shared/mount";
import themeCss from "./valentine.css?raw";

const HEART_COLORS = ["#f43f5e", "#fb7185", "#fda4af", "#ec4899", "#fb923c"];

function heartSvg(color: string): string {
  return `<svg viewBox="0 0 24 22" fill="none">
    <path fill="${color}" d="M12 20.5S2 14.2 2 7.4A5.4 5.4 0 0 1 12 4.5a5.4 5.4 0 0 1 10 2.9c0 6.8-10 13.1-10 13.1z"/>
  </svg>`;
}

const LOVEBIRDS_SVG = `<svg viewBox="0 0 88 74" fill="none">
  <path d="M8 66c18-5 54-5 72 0" stroke="#92400e" stroke-width="5.5" stroke-linecap="round"/>
  <path fill="#f43f5e" d="M44 18s-7-4.5-7-9.2a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 4.7-7 9.2-7 9.2z"/>
  <ellipse fill="#fb7185" cx="27" cy="46" rx="16" ry="18"/>
  <ellipse fill="#ffe4e6" cx="30" cy="50" rx="8.5" ry="10"/>
  <path class="eyes" d="M31 41h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="41,43 46,46 41,49"/>
  <ellipse fill="#ec4899" cx="61" cy="46" rx="16" ry="18"/>
  <ellipse fill="#fce7f3" cx="58" cy="50" rx="8.5" ry="10"/>
  <path class="eyes" d="M57 41h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="47,43 42,46 47,49"/>
</svg>`;

const BUNNY_SVG = `<svg viewBox="0 0 64 80" fill="none">
  <ellipse fill="#fce7f3" cx="23" cy="18" rx="6" ry="16" transform="rotate(-8 23 18)"/>
  <ellipse fill="#fbcfe8" cx="23" cy="19" rx="3" ry="10" transform="rotate(-8 23 19)"/>
  <ellipse fill="#fce7f3" cx="41" cy="18" rx="6" ry="16" transform="rotate(8 41 18)"/>
  <ellipse fill="#fbcfe8" cx="41" cy="19" rx="3" ry="10" transform="rotate(8 41 19)"/>
  <path fill="#fce7f3" d="M32 48c13 0 19 11 19 32H13c0-21 6-32 19-32z"/>
  <circle fill="#fce7f3" cx="32" cy="38" r="16"/>
  <circle fill="#fda4af" cx="21" cy="42" r="3.4" opacity="0.7"/>
  <circle fill="#fda4af" cx="43" cy="42" r="3.4" opacity="0.7"/>
  <path class="eyes" d="M25 36h0M39 36h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <path fill="#e11d48" d="M32 71s-9-5.6-9-11.4a4.8 4.8 0 0 1 9-2.5 4.8 4.8 0 0 1 9 2.5c0 5.8-9 11.4-9 11.4z"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 2, 14, 2, 14);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-valentine");
  const cast = createLayer("confetti-cast confetti-valentine-cast");

  const count = Math.min(22, Math.max(10, Math.floor(innerWidth / 68)));
  for (let i = 0; i < count; i++) {
    const color = HEART_COLORS[i % HEART_COLORS.length]!;
    const wrap = document.createElement("div");
    wrap.className = "heart";
    wrap.style.setProperty("--x", `${Math.random() * 100}%`);
    wrap.style.setProperty("--size", `${11 + Math.random() * 12}px`);
    wrap.style.setProperty(
      "--alpha",
      `${(0.32 + Math.random() * 0.36).toFixed(2)}`,
    );
    wrap.style.setProperty("--dur", `${14 + Math.random() * 12}s`);
    wrap.style.setProperty("--start", `${Math.random() * -24}s`);
    wrap.style.setProperty("--rot", `${(Math.random() - 0.5) * 32}deg`);
    wrap.innerHTML = heartSvg(color);
    stage.append(wrap);
  }

  const birdsWrap = document.createElement("div");
  birdsWrap.className = "confetti-actor confetti-greeter birds-wrap";
  birdsWrap.append(
    createSign("Happy Valentine's Day!", "confetti-valentine-sign"),
  );
  birdsWrap.insertAdjacentHTML("beforeend", LOVEBIRDS_SVG);

  const bunnyWrap = document.createElement("div");
  bunnyWrap.className = "confetti-actor bunny-wrap";
  bunnyWrap.innerHTML = BUNNY_SVG;

  cast.append(bunnyWrap, birdsWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));

  let lastSpawn = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const now = Date.now();
    if (now - lastSpawn < 180) return;
    if (e.clientY < innerHeight - 130) return;
    lastSpawn = now;
    const f = document.createElement("span");
    f.className = "flutter";
    f.style.setProperty("--x", `${e.clientX}px`);
    f.style.setProperty("--y", `${e.clientY}px`);
    f.style.setProperty("--dx", `${(Math.random() - 0.5) * 36}px`);
    f.innerHTML = heartSvg(
      HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]!,
    );
    f.addEventListener("animationend", () => f.remove(), { once: true });
    stage.append(f);
  };
  addEventListener("pointermove", onMove, { passive: true });

  return () => {
    stopDuck();
    removeEventListener("pointermove", onMove);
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
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
