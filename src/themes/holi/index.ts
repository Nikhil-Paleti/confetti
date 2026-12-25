import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign, prefersReducedMotion } from "../shared/mount";
import themeCss from "./holi.css?raw";

const GULAL = [
  "#ec4899",
  "#f59e0b",
  "#14b8a6",
  "#a855f7",
  "#f97316",
  "#06b6d4",
];

const PUPPY_SVG = `<svg viewBox="0 0 68 78" fill="none">
  <ellipse fill="#ec4899" cx="14" cy="34" rx="8" ry="15" transform="rotate(14 14 34)"/>
  <ellipse fill="#14b8a6" cx="54" cy="34" rx="8" ry="15" transform="rotate(-14 54 34)"/>
  <path fill="#f5ede3" d="M34 45c14 0 21 11 21 33H13c0-22 7-33 21-33z"/>
  <rect fill="#f5ede3" x="15" y="16" width="38" height="33" rx="16.5"/>
  <circle fill="#facc15" cx="22" cy="25" r="5" opacity="0.75"/>
  <circle fill="#a855f7" cx="46" cy="40" r="4.5" opacity="0.68"/>
  <circle fill="#f97316" cx="25" cy="60" r="5.5" opacity="0.65"/>
  <path class="eyes" d="M26 31h0M42 31h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="34" cy="37" rx="3.4" ry="2.5"/>
  <path d="M31 41q3 3 6 0" stroke="#1d2433" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M23 50h22" stroke="#ec4899" stroke-width="6.5" stroke-linecap="round"/>
</svg>`;

const BOWLS_SVG = `<svg viewBox="0 0 88 54" fill="none">
  <path fill="#ec4899" d="M10 34q11-18 22 0z"/>
  <path fill="#b45309" d="M7 34h28l-4 14H11z"/>
  <path fill="#facc15" d="M33 30q11-18 22 0z"/>
  <path fill="#92400e" d="M30 30h28l-4 18H34z"/>
  <path fill="#14b8a6" d="M56 34q11-18 22 0z"/>
  <path fill="#b45309" d="M53 34h28l-4 14H57z"/>
</svg>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-holi");
  const cast = createLayer("confetti-cast confetti-holi-cast");

  const clouds = [
    { x: "8%", y: "14%", size: "220px", dur: "9s", delay: "-1s", c: "#ec4899" },
    {
      x: "92%",
      y: "18%",
      size: "240px",
      dur: "10s",
      delay: "-4s",
      c: "#14b8a6",
    },
    {
      x: "14%",
      y: "86%",
      size: "210px",
      dur: "8.5s",
      delay: "-2s",
      c: "#facc15",
    },
    {
      x: "88%",
      y: "84%",
      size: "220px",
      dur: "9.5s",
      delay: "-5s",
      c: "#a855f7",
    },
  ];
  for (const c of clouds) {
    const el = document.createElement("div");
    el.className = "cloud";
    el.style.setProperty("--x", c.x);
    el.style.setProperty("--y", c.y);
    el.style.setProperty("--size", c.size);
    el.style.setProperty("--dur", c.dur);
    el.style.setProperty("--delay", c.delay);
    el.style.setProperty("--c", c.c);
    stage.append(el);
  }

  const moteCount = Math.min(34, Math.max(14, Math.floor(innerWidth / 44)));
  for (let i = 0; i < moteCount; i++) {
    const mote = document.createElement("span");
    mote.className = "mote";
    mote.style.setProperty("--x", `${Math.random() * 100}%`);
    mote.style.setProperty("--size", `${4 + Math.random() * 5}px`);
    mote.style.setProperty("--dur", `${14 + Math.random() * 14}s`);
    mote.style.setProperty("--start", `${Math.random() * -24}s`);
    mote.style.setProperty("--c", GULAL[i % GULAL.length]!);
    stage.append(mote);
  }

  const pupWrap = document.createElement("div");
  pupWrap.className = "confetti-actor confetti-greeter pup-wrap";
  pupWrap.append(createSign("Happy Holi!", "confetti-holi-sign"));
  pupWrap.insertAdjacentHTML("beforeend", PUPPY_SVG);

  const bowlsWrap = document.createElement("div");
  bowlsWrap.className = "confetti-actor bowls-wrap";
  bowlsWrap.innerHTML = BOWLS_SVG;

  cast.append(bowlsWrap, pupWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));

  let lastPuff = 0;
  let colorIdx = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const now = Date.now();
    if (now - lastPuff < 160) return;
    lastPuff = now;
    const puff = document.createElement("span");
    puff.className = "puff";
    puff.style.setProperty("--x", `${e.clientX}px`);
    puff.style.setProperty("--y", `${e.clientY}px`);
    puff.style.setProperty("--c", GULAL[colorIdx++ % GULAL.length]!);
    puff.addEventListener("animationend", () => puff.remove(), { once: true });
    stage.append(puff);
  };
  addEventListener("pointermove", onMove, { passive: true });

  return () => {
    stopDuck();
    removeEventListener("pointermove", onMove);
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
