import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./lunar-new-year.css?raw";

const LANTERN_SVG = `<svg viewBox="0 0 56 88" fill="none">
  <line x1="28" y1="0" x2="28" y2="12" stroke="#ca8a04" stroke-width="2.4"/>
  <rect fill="#eab308" x="18" y="11" width="20" height="5" rx="2"/>
  <ellipse fill="#dc2626" cx="28" cy="36" rx="21" ry="21"/>
  <ellipse stroke="#f59e0b" stroke-width="1.4" cx="28" cy="36" rx="12" ry="20.5" opacity="0.72"/>
  <line x1="28" y1="16" x2="28" y2="56" stroke="#f59e0b" stroke-width="1.4" opacity="0.72"/>
  <rect fill="#eab308" x="19" y="55" width="18" height="5" rx="2"/>
  <path d="M28 60v13M24 64l-2 14M32 64l2 14" stroke="#ef4444" stroke-width="2.3" stroke-linecap="round"/>
  <circle fill="#fde047" cx="28" cy="64" r="2.6"/>
</svg>`;

const lnySign = svgSignGroup({
  text: "Happy Lunar New Year!",
  bg: "#991b1b",
  border: "#eab308",
  ink: "#fef08a",
  post: "#ca8a04",
  rightX: -6,
  topAccent: (x, y, w) =>
    `<rect fill="#eab308" x="${x - 3}" y="${y - 1}" width="5" height="24" rx="2"/><rect fill="#eab308" x="${x + w - 2}" y="${y - 1}" width="5" height="24" rx="2"/>`,
});

// Four rounded Lunar New Year friends: friendly dragon, panda (holding the
// calligraphy scroll), red-envelope bunny, and lucky cat.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <path d="M16 14l-5-8M48 14l5-8" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
  <path fill="#f59e0b" d="M10 27c-5-3-6-9-1-11 4-2 8 3 8 8zM54 27c5-3 6-9 1-11-4-2-8 3-8 8z"/>
  <path fill="#dc2626" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <ellipse fill="#fef08a" cx="32" cy="57" rx="10" ry="12"/>
  <rect fill="#dc2626" x="11" y="13" width="42" height="31" rx="15.5"/>
  <rect fill="#ef4444" x="16" y="28" width="32" height="16" rx="8"/>
  <circle fill="#fef08a" cx="22" cy="24" r="4.5"/>
  <circle fill="#fef08a" cx="42" cy="24" r="4.5"/>
  <path class="eyes" d="M22 24h0M42 24h0" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>
  <circle fill="#991b1b" cx="28" cy="36" r="2"/><circle fill="#991b1b" cx="36" cy="36" r="2"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${lnySign}
  <path d="M16 14h0M48 14h0" stroke="#1d2433" stroke-width="14" stroke-linecap="round"/>
  <path fill="#1d2433" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <ellipse fill="#fff" cx="32" cy="57" rx="12" ry="14"/>
  <rect fill="#fff" stroke="#e2e8f0" stroke-width="1.5" x="10" y="9" width="44" height="34" rx="17"/>
  <path d="M12 48 -6 45" stroke="#1d2433" stroke-width="8.5" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="22" cy="26" rx="5.5" ry="6.5" transform="rotate(-12 22 26)"/>
  <ellipse fill="#1d2433" cx="42" cy="26" rx="5.5" ry="6.5" transform="rotate(12 42 26)"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="31" rx="3" ry="2.2"/>
  <circle fill="#f97316" cx="32" cy="7" r="6"/>
  <path d="M32 1c2-2 5-1 5 1" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M21 46h22" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#fff7ed" cx="22" cy="14" rx="6" ry="14" transform="rotate(-7 22 14)"/>
  <ellipse fill="#fca5a5" cx="22" cy="15" rx="3" ry="8" transform="rotate(-7 22 15)"/>
  <ellipse fill="#fff7ed" cx="42" cy="14" rx="6" ry="14" transform="rotate(7 42 14)"/>
  <ellipse fill="#fca5a5" cx="42" cy="15" rx="3" ry="8" transform="rotate(7 42 15)"/>
  <path fill="#fff7ed" d="M32 41c13 0 20 11 20 31H12c0-20 7-31 20-31z"/>
  <rect fill="#fff7ed" x="13" y="19" width="38" height="29" rx="14.5"/>
  <path class="eyes" d="M24 31h0M40 31h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <rect fill="#dc2626" x="22" y="48" width="20" height="20" rx="3"/>
  <circle fill="#facc15" cx="32" cy="56" r="4"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <polygon fill="#fff7ed" points="14,25 12,7 27,18"/>
  <polygon fill="#fff7ed" points="50,25 52,7 37,18"/>
  <polygon fill="#ef4444" points="16,22 15,12 24,18"/>
  <polygon fill="#ef4444" points="48,22 49,12 40,18"/>
  <path fill="#fff7ed" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#fff7ed" x="13" y="15" width="38" height="31" rx="15.5"/>
  <path class="eyes" d="M24 29h0M40 29h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M20 46h24" stroke="#dc2626" stroke-width="7.5" stroke-linecap="round"/>
  <ellipse fill="#facc15" cx="32" cy="56" rx="7" ry="9"/>
  <rect fill="#b45309" x="30" y="53" width="4" height="6" rx="1"/>
</svg></b>`;

interface Lantern {
  el: HTMLElement;
  angle: number;
  vel: number;
  phase: number;
}

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-lny");
  const cast = createLayer("confetti-cast");

  const specs = [
    { x: "4%", size: "38px" },
    { x: "10%", size: "28px" },
    { x: "90%", size: "28px" },
    { x: "96%", size: "38px" },
  ];

  const lanterns: Lantern[] = specs.map((s, i) => {
    const el = document.createElement("div");
    el.className = "lantern";
    el.style.setProperty("--x", s.x);
    el.style.setProperty("--size", s.size);
    el.innerHTML = LANTERN_SVG;
    stage.append(el);
    return { el, angle: 0, vel: 0, phase: i * 1.1 };
  });

  const emberCount = Math.min(24, Math.max(12, Math.floor(innerWidth / 64)));
  for (let i = 0; i < emberCount; i++) {
    const ember = document.createElement("span");
    ember.className = "ember";
    ember.style.setProperty("--x", `${Math.random() * 100}%`);
    ember.style.setProperty("--size", `${4 + Math.random() * 4.5}px`);
    ember.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
    ember.style.setProperty("--start", `${Math.random() * -20}s`);
    stage.append(ember);
  }

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll("b"));

  let lastX = 0;
  let lastGlint = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    const vx = Math.max(-24, Math.min(24, e.clientX - lastX));
    lastX = e.clientX;
    if (e.clientY > 130) return;

    const now = Date.now();
    for (const l of lanterns) {
      const r = l.el.getBoundingClientRect();
      if (r.width === 0) continue;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.5;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 58) {
        l.vel += -vx * 0.14;
        if (
          now - lastGlint > 120 &&
          stage.querySelectorAll(".glint").length < 24
        ) {
          lastGlint = now;
          for (let k = 0; k < 3; k++) {
            const g = document.createElement("span");
            g.className = "glint";
            g.style.setProperty("--x", `${cx + (Math.random() - 0.5) * 18}px`);
            g.style.setProperty("--y", `${r.bottom - 14}px`);
            g.style.setProperty("--dx", `${(Math.random() - 0.5) * 34}px`);
            g.style.setProperty("--dy", `${34 + Math.random() * 44}px`);
            g.addEventListener("animationend", () => g.remove(), {
              once: true,
            });
            stage.append(g);
          }
        }
      }
    }
  };
  addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  if (!prefersReducedMotion()) {
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      for (const l of lanterns) {
        const rest = Math.sin(now * 0.0014 + l.phase) * 3.5;
        l.vel += (rest - l.angle) * 0.055;
        l.vel *= 0.92;
        l.angle = Math.max(-36, Math.min(36, l.angle + l.vel));
        l.el.style.transform = `rotate(${l.angle.toFixed(2)}deg)`;
      }
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    stopDuck();
    removeEventListener("pointermove", onMove);
    stage.remove();
    cast.remove();
  };
}

export const lunarNewYear: Theme = {
  id: "lunar-new-year",
  name: "Lunar New Year",
  greeting: "Happy Lunar New Year!",
  when: "Jan–Feb (Lunar)",
  accent: "#dc2626",
  runsOn: schedule.lunarNewYear,
  css: `${baseCss}\n${themeCss}`,
  start,
};
