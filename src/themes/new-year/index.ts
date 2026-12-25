import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign, prefersReducedMotion } from "../shared/mount";
import themeCss from "./new-year.css?raw";

const PALETTE = ["#f59e0b", "#ec4899", "#38bdf8", "#a78bfa", "#fbbf24"];

const BEAR_SVG = `<svg viewBox="0 0 68 82" fill="none">
  <polygon fill="#f59e0b" points="34,2 22,22 46,22"/>
  <path d="M26 15l15-3M29 9l10-2" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
  <circle fill="#ec4899" cx="34" cy="3" r="3.5"/>
  <circle fill="#8b5e3c" cx="19" cy="27" r="7.5"/>
  <circle fill="#8b5e3c" cx="49" cy="27" r="7.5"/>
  <circle fill="#d4a373" cx="19" cy="27" r="3.5"/>
  <circle fill="#d4a373" cx="49" cy="27" r="3.5"/>
  <path fill="#8b5e3c" d="M34 48c14 0 21 12 21 34H13c0-22 7-34 21-34z"/>
  <rect fill="#8b5e3c" x="14" y="21" width="40" height="33" rx="16.5"/>
  <ellipse fill="#f3dfc1" cx="34" cy="43" rx="10" ry="7.5"/>
  <path class="eyes" d="M25 35h0M43 35h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="34" cy="40.5" rx="3.2" ry="2.3"/>
  <path d="M26 57l8 4 8-4" stroke="#eab308" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle fill="#fef08a" cx="34" cy="61" r="2.6"/>
</svg>`;

const OWL_SVG = `<svg viewBox="0 0 64 78" fill="none">
  <polygon fill="#38bdf8" points="32,2 22,19 42,19"/>
  <circle fill="#fde047" cx="32" cy="3" r="3.2"/>
  <path fill="#475569" d="M32 18c13 0 20 11 20 27v33H12V45c0-16 7-27 20-27z"/>
  <ellipse fill="#e2e8f0" cx="32" cy="56" rx="13" ry="15"/>
  <circle fill="#fff" cx="24" cy="35" r="8"/>
  <circle fill="#fff" cx="40" cy="35" r="8"/>
  <path class="eyes" d="M24 35h0M40 35h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <polygon fill="#f59e0b" points="32,38 28,44 36,44"/>
  <path d="M52 46l8-16" stroke="#eab308" stroke-width="2.5" stroke-linecap="round"/>
  <path fill="#fde047" d="M60 22l1.8 4.4 4.7.5-3.6 3.1 1.1 4.6-4-2.5-4 2.5 1.1-4.6-3.6-3.1 4.7-.5z"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 12, 31, 1, 2);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-ny");
  const cast = createLayer("confetti-cast confetti-ny-cast");

  const bursts = [
    {
      x: "16%",
      y: "18%",
      r: "92px",
      dur: "6.4s",
      delay: "-1.1s",
      c: "#f59e0b",
    },
    {
      x: "82%",
      y: "15%",
      r: "104px",
      dur: "7.2s",
      delay: "-3.6s",
      c: "#ec4899",
    },
    {
      x: "50%",
      y: "12%",
      r: "84px",
      dur: "5.8s",
      delay: "-4.8s",
      c: "#38bdf8",
    },
    {
      x: "30%",
      y: "26%",
      r: "78px",
      dur: "8.1s",
      delay: "-2.3s",
      c: "#a78bfa",
    },
    {
      x: "70%",
      y: "24%",
      r: "88px",
      dur: "6.9s",
      delay: "-5.2s",
      c: "#fbbf24",
    },
  ];

  for (const b of bursts) {
    const el = document.createElement("div");
    el.className = "burst";
    el.style.setProperty("--x", b.x);
    el.style.setProperty("--y", b.y);
    el.style.setProperty("--r", b.r);
    el.style.setProperty("--dur", b.dur);
    el.style.setProperty("--delay", b.delay);
    el.style.setProperty("--c", b.c);
    for (let k = 0; k < 10; k++) {
      const ray = document.createElement("span");
      ray.style.setProperty("--a", `${k * 36}deg`);
      el.append(ray);
    }
    stage.append(el);
  }

  const ribbonCount = Math.min(28, Math.max(12, Math.floor(innerWidth / 55)));
  for (let i = 0; i < ribbonCount; i++) {
    const ribbon = document.createElement("i");
    ribbon.style.setProperty("--x", `${Math.random() * 100}%`);
    ribbon.style.setProperty("--w", `${5 + Math.random() * 4}px`);
    ribbon.style.setProperty("--h", `${9 + Math.random() * 7}px`);
    ribbon.style.setProperty("--dur", `${10 + Math.random() * 10}s`);
    ribbon.style.setProperty("--start", `${Math.random() * -18}s`);
    ribbon.style.setProperty("--c", PALETTE[i % PALETTE.length]!);
    stage.append(ribbon);
  }

  const bearWrap = document.createElement("div");
  bearWrap.className = "confetti-actor confetti-greeter bear-wrap";
  bearWrap.append(createSign("Happy New Year!", "confetti-ny-sign"));
  bearWrap.insertAdjacentHTML("beforeend", BEAR_SVG);

  const owlWrap = document.createElement("div");
  owlWrap.className = "confetti-actor owl-wrap";
  owlWrap.innerHTML = OWL_SVG;

  cast.append(owlWrap, bearWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));

  const onPointerDown = (e: PointerEvent) => {
    if (prefersReducedMotion()) return;
    if (stage.querySelectorAll(".pop").length > 24) return;
    for (let k = 0; k < 7; k++) {
      const angle = (Math.PI * 2 * k) / 7 + Math.random() * 0.3;
      const dist = 24 + Math.random() * 28;
      const spark = document.createElement("span");
      spark.className = "pop";
      spark.style.setProperty("--x", `${e.clientX}px`);
      spark.style.setProperty("--y", `${e.clientY}px`);
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      spark.style.setProperty("--c", PALETTE[k % PALETTE.length]!);
      spark.addEventListener("animationend", () => spark.remove(), {
        once: true,
      });
      stage.append(spark);
    }
  };
  addEventListener("pointerdown", onPointerDown, { passive: true });

  return () => {
    stopDuck();
    removeEventListener("pointerdown", onPointerDown);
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
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
