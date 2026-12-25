import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { basketSvg, bikeBunnySvg, heartSvg } from "./artwork";
import css from "./valentine.css?raw";

const HEART_COLORS: readonly string[] = ["#e11d48", "#f43f5e", "#fb7185"];

/**
 * Valentine's Day — a woven wicker basket overflowing with roses and
 * wax-sealed love letters in the bottom-left corner, while a cute cream bunny
 * rides a vintage rose-basket bicycle along the blush floor verge behind the
 * signpost, trailing tiny hearts and sparse blended petals. Brushing or
 * tapping the cycling bunny makes it hop and pop hearts; brushing or tapping
 * the rose basket rustles it and floats hearts upward.
 */
function start(): () => void {
  const layer = createLayer("confetti-val");

  const petals = document.createElement("div");
  petals.className = "confetti-val-petals";
  const petalCount = Math.min(14, Math.max(8, Math.floor(innerWidth / 95)));
  for (let i = 0; i < petalCount; i++) {
    const p = document.createElement("i");
    p.style.setProperty("--x", `${Math.random() * 100}%`);
    p.style.setProperty("--near", `${Math.random()}`);
    p.style.setProperty("--start", `${Math.random() * -36}s`);
    petals.append(p);
  }

  const ground = document.createElement("div");
  ground.className = "confetti-val-ground";

  const parade = document.createElement("div");
  parade.className = "confetti-val-parade";
  const paradeInner = document.createElement("div");
  paradeInner.className = "confetti-val-parade-inner";
  paradeInner.innerHTML = bikeBunnySvg;
  parade.append(paradeInner);

  const basket = document.createElement("div");
  basket.className = "confetti-val-basket";
  basket.innerHTML = basketSvg;

  layer.append(petals, ground, parade, basket);
  document.body.append(layer);

  const still = prefersReducedMotion();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  let activeHearts = 0;
  const popHearts = (x: number, y: number, count: number) => {
    if (still) return;
    for (let i = 0; i < count; i++) {
      if (activeHearts >= 16) return;
      activeHearts++;
      const el = document.createElement("span");
      el.className = "confetti-val-heart";
      el.innerHTML = heartSvg;
      const spreadX = (i - (count - 1) / 2) * 14 + (Math.random() - 0.5) * 10;
      const drift = (Math.random() - 0.5) * 28;
      const color = HEART_COLORS[i % HEART_COLORS.length]!;
      el.style.left = `${x + spreadX}px`;
      el.style.top = `${y - Math.random() * 8}px`;
      el.style.setProperty("--drift", `${drift.toFixed(1)}px`);
      el.style.setProperty("--heart-color", color);
      const size = 9 + Math.random() * 5;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      layer.append(el);

      scheduleTimer(() => {
        el.remove();
        activeHearts = Math.max(0, activeHearts - 1);
      }, 1180);
    }
  };

  let cheerTimer: ReturnType<typeof setTimeout> | undefined;
  let rustleTimer: ReturnType<typeof setTimeout> | undefined;

  const hit = (r: DOMRect, x: number, y: number, pad: number) =>
    r.width > 0 &&
    x >= r.left - pad &&
    x <= r.right + pad &&
    y >= r.top - pad &&
    y <= r.bottom + pad;

  const onInteract = (e: PointerEvent) => {
    if (still || e.clientY < innerHeight - 135) return;

    const pr = parade.getBoundingClientRect();
    if (cheerTimer === undefined && hit(pr, e.clientX, e.clientY, 14)) {
      paradeInner.classList.add("cheer");
      popHearts(pr.left + pr.width * 0.55, pr.top + 10, 4);
      cheerTimer = scheduleTimer(() => {
        cheerTimer = undefined;
        paradeInner.classList.remove("cheer");
      }, 620);
    }

    const br = basket.getBoundingClientRect();
    if (rustleTimer === undefined && hit(br, e.clientX, e.clientY, 10)) {
      basket.classList.add("rustle");
      popHearts(br.left + br.width * 0.5, br.top + 12, 3);
      rustleTimer = scheduleTimer(() => {
        rustleTimer = undefined;
        basket.classList.remove("rustle");
      }, 600);
    }
  };

  addEventListener("pointermove", onInteract, { passive: true });
  addEventListener("pointerdown", onInteract, { passive: true });

  return () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    removeEventListener("pointermove", onInteract);
    removeEventListener("pointerdown", onInteract);
    layer.remove();
  };
}

export const valentine: Theme = {
  id: "valentine",
  name: "Valentine's Day",
  greeting: "Happy Valentine's Day!",
  when: "Feb 14",
  accent: "#f43f5e",
  runsOn: schedule.valentine,
  css,
  start,
};
