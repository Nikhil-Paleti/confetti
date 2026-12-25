import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { featherSvg, harvestCornerSvg, turkeySvg } from "./artwork";
import css from "./thanksgiving.css?raw";

/**
 * Thanksgiving — a cozy bottom-left pumpkin patch with heirloom pumpkins,
 * tied golden wheat, and a steaming pumpkin pie, paired with a cheeky plump
 * storybook turkey strutting calmly in a loop along a warm harvest verge
 * (passing cleanly behind the signpost) and sparse blended autumn leaves.
 * Brushing or tapping the turkey makes it hop and fan its tail proudly;
 * brushing or tapping the patch gently wobbles the wheat and pie.
 */
function start(): () => void {
  const layer = createLayer("confetti-tg");

  const leaves = document.createElement("div");
  leaves.className = "confetti-tg-leaves";
  const leafCount = Math.min(14, Math.max(8, Math.floor(innerWidth / 95)));
  for (let i = 0; i < leafCount; i++) {
    const leaf = document.createElement("i");
    leaf.style.setProperty("--x", `${Math.random() * 100}%`);
    leaf.style.setProperty("--near", `${Math.random()}`);
    leaf.style.setProperty("--start", `${Math.random() * -36}s`);
    leaves.append(leaf);
  }

  const ground = document.createElement("div");
  ground.className = "confetti-tg-ground";

  const turkey = document.createElement("div");
  turkey.className = "confetti-tg-turkey";
  const turkeyInner = document.createElement("div");
  turkeyInner.className = "confetti-tg-turkey-inner";
  turkeyInner.innerHTML = turkeySvg;
  turkey.append(turkeyInner);

  const corner = document.createElement("div");
  corner.className = "confetti-tg-corner";
  corner.innerHTML = harvestCornerSvg;

  layer.append(leaves, ground, turkey, corner);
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

  let activeFeathers = 0;
  const popFeathers = (x: number, y: number) => {
    if (still) return;
    for (let i = 0; i < 2; i++) {
      if (activeFeathers >= 10) return;
      activeFeathers++;
      const el = document.createElement("span");
      el.className = "confetti-tg-feather";
      el.innerHTML = featherSvg;
      const drift = (i === 0 ? -1 : 1) * (14 + Math.random() * 18);
      const spin = (i === 0 ? -1 : 1) * (18 + Math.random() * 20);
      el.style.left = `${x + (Math.random() - 0.5) * 14}px`;
      el.style.top = `${y - Math.random() * 8}px`;
      el.style.setProperty("--drift", `${drift.toFixed(1)}px`);
      el.style.setProperty("--spin", `${spin.toFixed(1)}deg`);
      layer.append(el);
      scheduleTimer(() => {
        el.remove();
        activeFeathers = Math.max(0, activeFeathers - 1);
      }, 1180);
    }
  };

  let proudTimer: ReturnType<typeof setTimeout> | undefined;
  let wobbleTimer: ReturnType<typeof setTimeout> | undefined;

  const hit = (r: DOMRect, x: number, y: number, pad: number) =>
    r.width > 0 &&
    x >= r.left - pad &&
    x <= r.right + pad &&
    y >= r.top - pad &&
    y <= r.bottom + pad;

  const onInteract = (e: PointerEvent) => {
    if (still || e.clientY < innerHeight - 135) return;

    const tr = turkey.getBoundingClientRect();
    if (proudTimer === undefined && hit(tr, e.clientX, e.clientY, 14)) {
      turkeyInner.classList.add("proud");
      popFeathers(tr.left + tr.width * 0.45, tr.top + tr.height * 0.35);
      proudTimer = scheduleTimer(() => {
        proudTimer = undefined;
        turkeyInner.classList.remove("proud");
      }, 640);
    }

    const cr = corner.getBoundingClientRect();
    if (wobbleTimer === undefined && hit(cr, e.clientX, e.clientY, 10)) {
      corner.classList.add("wobble");
      wobbleTimer = scheduleTimer(() => {
        wobbleTimer = undefined;
        corner.classList.remove("wobble");
      }, 580);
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

export const thanksgiving: Theme = {
  id: "thanksgiving",
  name: "Thanksgiving",
  greeting: "Happy Thanksgiving!",
  when: "4th Thu of Nov",
  accent: "#d97706",
  runsOn: schedule.thanksgiving,
  css,
  start,
};
