import type { Theme } from "..";
import baseCss from "../shared/base.css?raw";
import { isFixedRange } from "../shared/dates";
import { watchDucking } from "../shared/duck";
import { createLayer, createSign, prefersReducedMotion } from "../shared/mount";
import themeCss from "./july-fourth.css?raw";

const COLORS = ["#dc2626", "#2563eb", "#60a5fa", "#f87171", "#f59e0b"];

const EAGLE_SVG = `<svg viewBox="0 0 68 82" fill="none">
  <rect fill="#1d4ed8" x="21" y="4" width="26" height="17" rx="3"/>
  <path d="M26 4v17M34 4v17M42 4v17" stroke="#ffffff" stroke-width="3.5"/>
  <rect fill="#dc2626" x="15" y="18" width="38" height="5" rx="2.5"/>
  <path fill="#78350f" d="M34 48c14 0 21 11 21 34H13c0-23 7-34 21-34z"/>
  <path fill="#92400e" d="M11 60c-3-8 2-15 8-14v24c-5-2-8-6-8-10zM57 60c3-8-2-15-8-14v24c5-2 8-6 8-10z"/>
  <circle fill="#f8fafc" cx="34" cy="36" r="16"/>
  <path fill="#f8fafc" d="M22 46l6 7 6-5 6 5 6-7z"/>
  <path class="eyes" d="M26 34h0M42 34h0" stroke="#1d2433" stroke-width="4.2" stroke-linecap="round"/>
  <path fill="#f59e0b" d="M30 38h8q2 0 1 2.2l-4 5.2q-1 1.1-2 0l-4-5.2q-1-2.2 1-2.2z"/>
</svg>`;

const FIREFLY_JAR_SVG = `<svg viewBox="0 0 56 72" fill="none">
  <rect fill="#94a3b8" x="16" y="14" width="24" height="7" rx="2.5"/>
  <rect fill="#e0f2fe" fill-opacity="0.55" stroke="#93c5fd" stroke-width="2.5" x="10" y="21" width="36" height="47" rx="10"/>
  <circle fill="#fde047" cx="22" cy="38" r="3.4"/>
  <circle fill="#fde047" cx="35" cy="48" r="3.8"/>
  <circle fill="#fef08a" cx="26" cy="56" r="2.8"/>
  <circle fill="#fde047" cx="33" cy="33" r="2.4"/>
</svg>`;

function runsOn(day: Date): boolean {
  return isFixedRange(day, 7, 4, 7, 4);
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-july4");
  const cast = createLayer("confetti-cast confetti-july4-cast");

  const bursts = [
    {
      x: "18%",
      y: "18%",
      r: "96px",
      dur: "5.8s",
      delay: "-0.8s",
      c: "#dc2626",
    },
    {
      x: "80%",
      y: "16%",
      r: "102px",
      dur: "6.6s",
      delay: "-3.1s",
      c: "#2563eb",
    },
    {
      x: "52%",
      y: "13%",
      r: "88px",
      dur: "6.2s",
      delay: "-4.4s",
      c: "#ef4444",
    },
    {
      x: "34%",
      y: "24%",
      r: "80px",
      dur: "7.4s",
      delay: "-2.1s",
      c: "#3b82f6",
    },
    {
      x: "68%",
      y: "26%",
      r: "86px",
      dur: "6.9s",
      delay: "-5.0s",
      c: "#f59e0b",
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
    for (let k = 0; k < 12; k++) {
      const ray = document.createElement("span");
      ray.style.setProperty("--a", `${k * 30}deg`);
      el.append(ray);
    }
    stage.append(el);
  }

  for (let i = 0; i < 12; i++) {
    const ff = document.createElement("span");
    ff.className = "firefly";
    ff.style.setProperty("--x", `${8 + Math.random() * 84}%`);
    ff.style.setProperty("--y", `${18 + Math.random() * 110}px`);
    ff.style.setProperty("--dur", `${3 + Math.random() * 3.5}s`);
    ff.style.setProperty("--delay", `${Math.random() * -5}s`);
    ff.style.setProperty("--dx", `${(Math.random() - 0.5) * 40}px`);
    stage.append(ff);
  }

  const eagleWrap = document.createElement("div");
  eagleWrap.className = "confetti-actor confetti-greeter eagle-wrap";
  eagleWrap.append(createSign("Happy 4th of July!", "confetti-july4-sign"));
  eagleWrap.insertAdjacentHTML("beforeend", EAGLE_SVG);

  const jarWrap = document.createElement("div");
  jarWrap.className = "confetti-actor jar-wrap";
  jarWrap.innerHTML = FIREFLY_JAR_SVG;

  cast.append(jarWrap, eagleWrap);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll(".confetti-actor"));

  const onPointerDown = (e: PointerEvent) => {
    if (prefersReducedMotion()) return;
    if (stage.querySelectorAll(".pop").length > 24) return;
    for (let k = 0; k < 8; k++) {
      const angle = (Math.PI * 2 * k) / 8;
      const dist = 26 + Math.random() * 24;
      const spark = document.createElement("span");
      spark.className = "pop";
      spark.style.setProperty("--x", `${e.clientX}px`);
      spark.style.setProperty("--y", `${e.clientY}px`);
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      spark.style.setProperty("--c", COLORS[k % COLORS.length]!);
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

export const julyFourth: Theme = {
  id: "july-fourth",
  name: "Fourth of July",
  greeting: "Happy 4th of July!",
  when: "Jul 4",
  accent: "#2563eb",
  runsOn,
  css: `${baseCss}\n${themeCss}`,
  start,
};
