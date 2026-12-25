import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./diwali.css?raw";

const SPARK_COLORS = ["#fef08a", "#fbbf24", "#f97316", "#fde047"];

const TORAN_SVG = `<svg viewBox="0 0 210 62" fill="none">
  <path d="M-4 4 Q 62 38, 134 20 Q 174 10, 208 2" stroke="#15803d" stroke-width="2.8" fill="none"/>
  <g>
    <circle fill="#f97316" cx="18" cy="16" r="7.5"/><circle fill="#facc15" cx="38" cy="24" r="7.5"/>
    <circle fill="#f97316" cx="60" cy="28" r="7.5"/><circle fill="#facc15" cx="84" cy="28" r="7.5"/>
    <circle fill="#f97316" cx="108" cy="24" r="7.5"/><circle fill="#facc15" cx="132" cy="19" r="7"/>
    <circle fill="#f97316" cx="156" cy="12" r="6.5"/><circle fill="#facc15" cx="180" cy="7" r="6"/>
  </g>
</svg>`;

function diyaSvg(delay: string): string {
  return `<svg viewBox="0 0 56 54" fill="none">
    <circle class="halo" fill="#fbbf24" cx="28" cy="19" r="14"/>
    <path class="flame" style="--fdelay:${delay}" fill="#f59e0b" d="M28 7c4 6 6 10 6 14a6 6 0 1 1-12 0c0-4 2-8 6-14z"/>
    <path class="flame" style="--fdelay:${delay}" fill="#fef08a" d="M28 12c2 3.5 3.2 6 3.2 8.2a3.2 3.2 0 1 1-6.4 0c0-2.2 1.2-4.7 3.2-8.2z"/>
    <path fill="#b45309" d="M6 31h44c-3 14-12 20-22 20S9 45 6 31z"/>
    <path d="M12 37q16 6 32 0" stroke="#facc15" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

const diwaliSign = svgSignGroup({
  text: "Happy Diwali!",
  bg: "#7f1d1d",
  border: "#fbbf24",
  ink: "#fef08a",
  post: "#b45309",
  rightX: -8,
  topAccent: (x, y, w) =>
    `<circle fill="#f97316" cx="${x + 11}" cy="${y}" r="3.4"/><circle fill="#facc15" cx="${x + w / 2}" cy="${y - 1}" r="3.2"/><circle fill="#f97316" cx="${x + w - 11}" cy="${y}" r="3.4"/>`,
});

// Four rounded festive friends: baby elephant, laddu bear (holding the Diwali
// plaque), peacock chick, and lantern mouse.
const characters = `
<b><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#94a3b8" cx="10" cy="30" rx="9" ry="13"/>
  <ellipse fill="#fda4af" cx="10" cy="31" rx="4.5" ry="7.5" opacity="0.7"/>
  <ellipse fill="#94a3b8" cx="54" cy="30" rx="9" ry="13"/>
  <ellipse fill="#fda4af" cx="54" cy="31" rx="4.5" ry="7.5" opacity="0.7"/>
  <path fill="#94a3b8" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <circle fill="#94a3b8" cx="32" cy="27" r="17"/>
  <path d="M32 34c0 9 3 14 9 13" stroke="#94a3b8" stroke-width="8.5" stroke-linecap="round"/>
  <path d="M21 48q11 8 22 0" stroke="#f97316" stroke-width="5.5" stroke-linecap="round"/>
  <circle fill="#facc15" cx="32" cy="53" r="3"/>
  <path d="M32 16v4.5" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>
  <path class="eyes" d="M23 26h0M41 26h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${diwaliSign}
  <path d="M16 14h0M48 14h0" stroke="#b4733e" stroke-width="14" stroke-linecap="round"/>
  <path fill="#b4733e" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#b4733e" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#f7dec0" cx="32" cy="32" rx="10" ry="8"/>
  <path d="M12 46 -6 44" stroke="#b4733e" stroke-width="8.5" stroke-linecap="round"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M30.5 29.5h3" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/>
  <path d="M20.5 45.5h23" stroke="#e9363d" stroke-width="8.5" stroke-linecap="round"/>
  <circle fill="#f59e0b" cx="32" cy="57" r="6"/>
  <circle fill="#fef08a" cx="30" cy="55" r="1.8"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#0d9488" cx="32" cy="36" rx="28" ry="22"/>
  <circle fill="#facc15" cx="14" cy="28" r="3.6"/><circle fill="#1e3a8a" cx="14" cy="28" r="1.6"/>
  <circle fill="#facc15" cx="32" cy="18" r="3.6"/><circle fill="#1e3a8a" cx="32" cy="18" r="1.6"/>
  <circle fill="#facc15" cx="50" cy="28" r="3.6"/><circle fill="#1e3a8a" cx="50" cy="28" r="1.6"/>
  <path fill="#2f74fa" d="M32 40c11 0 17 11 17 32H15c0-21 6-32 17-32z"/>
  <circle fill="#2f74fa" cx="32" cy="32" r="13"/>
  <path class="eyes" d="M26 30h0M38 30h0" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
  <path fill="#fb8a00" d="M28 34h8q2 0 1 1.6l-3.8 4.4q-1.2 1.2-2.4 0L27 35.6Q26 34 28 34z"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <circle fill="#cbd5e1" cx="16" cy="19" r="9.5"/>
  <circle fill="#fda4af" cx="16" cy="19" r="5"/>
  <circle fill="#cbd5e1" cx="48" cy="19" r="9.5"/>
  <circle fill="#fda4af" cx="48" cy="19" r="5"/>
  <path fill="#cbd5e1" d="M32 40c13 0 20 11 20 32H12c0-21 7-32 20-32z"/>
  <rect fill="#cbd5e1" x="13" y="16" width="38" height="30" rx="15"/>
  <path class="eyes" d="M24 29h0M40 29h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <circle fill="#f43f5e" cx="32" cy="35" r="2.8"/>
  <path d="M21 47h22" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
  <path fill="#fbbf24" d="M32 51c2.4 3.5 3.6 6 3.6 8.2a3.6 3.6 0 1 1-7.2 0c0-2.2 1.2-4.7 3.6-8.2z"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage confetti-diwali");
  const cast = createLayer("confetti-cast");

  const leftToran = document.createElement("div");
  leftToran.className = "toran left";
  leftToran.innerHTML = TORAN_SVG;

  const rightToran = document.createElement("div");
  rightToran.className = "toran right";
  rightToran.innerHTML = TORAN_SVG;
  stage.append(leftToran, rightToran);

  const count = Math.min(24, Math.max(12, Math.floor(innerWidth / 60)));
  for (let i = 0; i < count; i++) {
    const ember = document.createElement("span");
    ember.className = "ember";
    ember.style.setProperty("--x", `${Math.random() * 100}%`);
    ember.style.setProperty("--size", `${4 + Math.random() * 4.5}px`);
    ember.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
    ember.style.setProperty("--start", `${Math.random() * -20}s`);
    stage.append(ember);
  }

  const row = document.createElement("div");
  row.className = "confetti-diwali-row";
  const diyas: HTMLElement[] = [];
  for (let i = 0; i < 7; i++) {
    const d = document.createElement("div");
    d.className = "diya";
    d.innerHTML = diyaSvg(`${(i * -0.35).toFixed(2)}s`);
    row.append(d);
    diyas.push(d);
  }
  stage.append(row);

  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll("b"));

  const litTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
  const spawnSparks = (x: number, y: number, n: number) => {
    if (stage.querySelectorAll(".spark-dot").length > 36) return;
    for (let k = 0; k < n; k++) {
      const s = document.createElement("span");
      s.className = "spark-dot";
      s.style.setProperty("--x", `${x}px`);
      s.style.setProperty("--y", `${y}px`);
      s.style.setProperty("--dx", `${(Math.random() - 0.5) * 64}px`);
      s.style.setProperty("--dy", `${-26 - Math.random() * 54}px`);
      s.style.setProperty("--c", SPARK_COLORS[k % SPARK_COLORS.length]!);
      s.addEventListener("animationend", () => s.remove(), { once: true });
      stage.append(s);
    }
  };

  let lastSpark = 0;
  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
    if (e.clientY < innerHeight - 110) return;

    const now = Date.now();
    for (const d of diyas) {
      const r = d.getBoundingClientRect();
      if (r.width === 0) continue;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.35;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 62) {
        if (!d.classList.contains("lit")) {
          d.classList.add("lit");
          spawnSparks(cx, cy, 6);
        }
        const prev = litTimers.get(d);
        if (prev) clearTimeout(prev);
        litTimers.set(
          d,
          setTimeout(() => d.classList.remove("lit"), 1400),
        );
      }
    }

    if (now - lastSpark > 90) {
      lastSpark = now;
      spawnSparks(e.clientX, e.clientY, 2);
    }
  };
  addEventListener("pointermove", onMove, { passive: true });

  return () => {
    stopDuck();
    removeEventListener("pointermove", onMove);
    for (const d of diyas) {
      const t = litTimers.get(d);
      if (t) clearTimeout(t);
    }
    stage.remove();
    cast.remove();
  };
}

export const diwali: Theme = {
  id: "diwali",
  name: "Diwali",
  greeting: "Happy Diwali!",
  when: "Oct–Nov (Lunar)",
  accent: "#f59e0b",
  runsOn: schedule.diwali,
  css: `${baseCss}\n${themeCss}`,
  start,
};
