import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { attachDrift } from "../shared/drift";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./halloween.css?raw";

const MOON_SVG = `<svg viewBox="0 0 56 56" fill="none">
  <path fill="#fbbf24" d="M36 8a20 20 0 1 0 14 34A16 16 0 1 1 36 8z"/>
  <circle fill="#fef08a" cx="44" cy="14" r="2"/>
  <circle fill="#fef08a" cx="50" cy="24" r="1.4"/>
</svg>`;

const BAT_SVG = `<svg viewBox="0 0 44 20" fill="none">
  <path fill="light-dark(#312e81, #c4b5fd)" d="M22 14c-4-4-8-2-12 2-1-6-5-9-10-10 4-4 11-4 17 1l2-4 3 3 3-3 2 4c6-5 13-5 17-1-5 1-9 4-10 10-4-4-8-6-12-2z"/>
</svg>`;

const halloweenSign = svgSignGroup({
  text: "Happy Halloween!",
  bg: "#2e1065",
  border: "#f97316",
  ink: "#fed7aa",
  post: "#475569",
  rightX: -8,
  tilt: 2.6,
  topAccent: (x, y) =>
    `<circle fill="#fbbf24" cx="${x + 10}" cy="${y}" r="3.4"/>`,
});

// Four rounded spooky-cute friends: friendly ghost, witch-hat black cat
// (holding the tilted spooky sign), grinning pumpkin, and vampire-cape bear.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <path fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" d="M32 8C18 8 11 18 11 33v35l7-5 7 5 7-5 7 5 7-5 7 5V33C53 18 46 8 32 8z"/>
  <path class="eyes" d="M24 30h0M40 30h0" stroke="#1e1b4b" stroke-width="5" stroke-linecap="round"/>
  <ellipse fill="#fda4af" cx="18" cy="37" rx="3.2" ry="2" opacity="0.7"/>
  <ellipse fill="#fda4af" cx="46" cy="37" rx="3.2" ry="2" opacity="0.7"/>
  <ellipse fill="#1e1b4b" cx="32" cy="40" rx="3.5" ry="4.2"/>
</svg></b>
<b><svg viewBox="-4 -10 72 82" fill="none">
  ${halloweenSign}
  <polygon fill="#312e81" points="32,-8 19,14 45,14"/>
  <rect fill="#312e81" x="12" y="12" width="40" height="5" rx="2.5"/>
  <rect fill="#f97316" x="22" y="9" width="20" height="4" rx="1.5"/>
  <path fill="#1e1b4b" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#1e1b4b" x="13" y="15" width="38" height="30" rx="15"/>
  <path d="M13 48 -6 45" stroke="#1e1b4b" stroke-width="8" stroke-linecap="round"/>
  <path class="eyes" d="M24 29h0M40 29h0" stroke="#fbbf24" stroke-width="4.6" stroke-linecap="round"/>
  <polygon fill="#f472b6" points="32,33 29.5,36 34.5,36"/>
  <path d="M21 47h22" stroke="#f97316" stroke-width="7.5" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path d="M32 22c0-6 4-10 8-10" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
  <ellipse fill="#ea580c" cx="32" cy="47" rx="25" ry="22"/>
  <ellipse fill="#f97316" cx="32" cy="47" rx="14" ry="22"/>
  <polygon fill="#fef08a" points="21,43 26,37 28,44"/>
  <polygon fill="#fef08a" points="43,43 38,37 36,44"/>
  <path fill="#fef08a" d="M19 52q13 9 26 0l-3 5-5-3-5 4-5-4-5 3z"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <path fill="#7f1d1d" d="M10 42l22 10 22-10 4 30H6z"/>
  <path d="M16 14h0M48 14h0" stroke="#475569" stroke-width="14" stroke-linecap="round"/>
  <path fill="#475569" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#475569" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#cbd5e1" cx="32" cy="32" rx="10" ry="8"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#facc15" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M28 34l1.5 3.5L31 34M33 34l1.5 3.5L36 34" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
</svg></b>`;

interface BatState {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseY: number;
  phase: number;
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-blend confetti-halloween");
  const cast = createLayer("confetti-cast");

  const moon = document.createElement("div");
  moon.className = "moon";
  moon.innerHTML = MOON_SVG;
  stage.append(moon);

  const wispColors = ["#a78bfa", "#fb923c", "#c084fc"];
  const count = Math.min(28, Math.max(14, Math.floor(innerWidth / 46)));
  for (let i = 0; i < count; i++) {
    const w = document.createElement("i");
    w.className = "wisp";
    w.style.setProperty("--x", `${Math.random() * 100}%`);
    w.style.setProperty("--near", `${Math.random()}`);
    w.style.setProperty("--start", `${Math.random() * -24}s`);
    w.style.setProperty("--c", wispColors[i % wispColors.length]!);
    stage.append(w);
  }

  const bats: BatState[] = Array.from({ length: 5 }, (_, i) => {
    const el = document.createElement("div");
    el.className = "bat";
    el.style.setProperty("--size", `${22 + (i % 3) * 7}px`);
    el.style.setProperty("--delay", `${(i * -0.17).toFixed(2)}s`);
    el.innerHTML = BAT_SVG;
    stage.append(el);
    const by = (0.09 + (i % 3) * 0.08) * innerHeight;
    return {
      el,
      x: (i / 5) * innerWidth,
      y: by,
      vx: 0.9 + (i % 3) * 0.35,
      vy: 0,
      baseY: by,
      phase: i * 1.4,
    };
  });

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDrift = attachDrift({
    layer: stage,
    cast,
    fallAnimation: "confetti-hw-fall",
    onBrush: (x, y) => {
      if (stage.querySelectorAll(".mist-puff").length > 16) return;
      const p = document.createElement("span");
      p.className = "mist-puff";
      p.style.setProperty("--x", `${x}px`);
      p.style.setProperty("--y", `${y}px`);
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
      p.addEventListener("animationend", () => p.remove(), { once: true });
      stage.append(p);
    },
  });

  let mouseX = -9999;
  let mouseY = -9999;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  if (!prefersReducedMotion()) {
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const w = innerWidth + 60;
      for (const b of bats) {
        const dx = b.x - mouseX;
        const dy = b.y - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 1) {
          b.vx += (dx / dist) * 0.65;
          b.vy += (dy / dist) * 0.65;
        }
        const targetY = b.baseY + Math.sin(now * 0.002 + b.phase) * 16;
        b.vy += (targetY - b.y) * 0.03;
        b.vx += (1.1 - b.vx) * 0.02;
        b.vy *= 0.92;
        b.x += b.vx;
        b.y = Math.max(16, Math.min(innerHeight * 0.42, b.y + b.vy));
        if (b.x > w) b.x = -48;
        if (b.x < -56) b.x = w - 10;
        const tilt = Math.max(-22, Math.min(22, b.vy * 4));
        b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      }
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    stopDrift();
    removeEventListener("pointermove", onMove);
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
  runsOn: schedule.halloween,
  css: `${baseCss}\n${themeCss}`,
  start,
};
