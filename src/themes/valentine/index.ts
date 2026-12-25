import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { bearSvg, bunnySvg, heartSvg, letterSvg } from "./artwork";
import css from "./valentine.css?raw";

const HEART_COLORS: readonly string[] = ["#e11d48", "#f43f5e", "#fb7185"];

/**
 * Valentine's Day — a shy honey bear holding a rose and a cream lop-ear bunny
 * passing a wax-sealed love letter back and forth along the bottom edge. Both
 * blush, hop, and pop tiny hearts when catching the letter or when brushed/tapped.
 */
function start(): () => void {
  const layer = createLayer("confetti-val");

  const petals = document.createElement("div");
  petals.className = "confetti-val-petals";
  const petalCount = Math.min(16, Math.max(8, Math.floor(innerWidth / 85)));
  for (let i = 0; i < petalCount; i++) {
    const p = document.createElement("i");
    p.style.setProperty("--x", `${Math.random() * 100}%`);
    p.style.setProperty("--near", `${Math.random()}`);
    p.style.setProperty("--start", `${Math.random() * -36}s`);
    petals.append(p);
  }

  const ground = document.createElement("div");
  ground.className = "confetti-val-ground";

  const letter = document.createElement("div");
  letter.className = "confetti-val-letter";
  letter.innerHTML = letterSvg;

  const bear = document.createElement("div");
  bear.className = "confetti-val-char confetti-val-bear";
  bear.innerHTML = bearSvg;

  const bunny = document.createElement("div");
  bunny.className = "confetti-val-char confetti-val-bunny";
  bunny.innerHTML = bunnySvg;

  layer.append(petals, ground, letter, bear, bunny);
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
      if (activeHearts >= 18) return;
      activeHearts++;
      const el = document.createElement("span");
      el.className = "confetti-val-heart";
      el.innerHTML = heartSvg;
      const spreadX = (i - (count - 1) / 2) * 14 + (Math.random() - 0.5) * 10;
      const drift = (Math.random() - 0.5) * 26;
      const color = HEART_COLORS[i % HEART_COLORS.length]!;
      el.style.left = `${x + spreadX}px`;
      el.style.top = `${y - Math.random() * 8}px`;
      el.style.setProperty("--drift", `${drift}px`);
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

  const blushTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
  const triggerBlush = (el: HTMLElement, x: number, y: number) => {
    if (blushTimers.has(el)) return;
    el.classList.add("blush");
    popHearts(x, y, 3);
    const id = scheduleTimer(() => {
      blushTimers.delete(el);
      el.classList.remove("blush");
    }, 650);
    blushTimers.set(el, id);
  };

  const triggerToss = (el: HTMLElement) => {
    el.classList.remove("toss");
    void el.offsetWidth;
    el.classList.add("toss");
    scheduleTimer(() => el.classList.remove("toss"), 440);
  };

  let raf = 0;
  let flying = false;
  let nextDir: "to-bunny" | "to-bear" = "to-bunny";
  let nextThrowTimer: ReturnType<typeof setTimeout> | undefined;
  let flight = {
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
    arcH: 48,
    duration: 2200,
    elapsed: 0,
    lastTrail: 0,
    letterW: 34,
    letterH: 25,
    lastX: 0,
    lastY: 0,
    dir: "to-bunny" as "to-bunny" | "to-bear",
  };

  const clearPendingThrow = () => {
    if (nextThrowTimer !== undefined) {
      clearTimeout(nextThrowTimer);
      timers.delete(nextThrowTimer);
      nextThrowTimer = undefined;
    }
  };

  let lastFrame = 0;
  const stepFlight = (now: number) => {
    if (!flying) return;
    raf = requestAnimationFrame(stepFlight);
    if (document.hidden) {
      lastFrame = now;
      return;
    }
    const dt = lastFrame ? Math.min(40, now - lastFrame) : 16;
    lastFrame = now;
    flight.elapsed += dt;

    const raw = Math.min(1, flight.elapsed / flight.duration);
    // Smooth ease-in-out horizontal glide with gentle low parabolic arc
    const p = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
    const x = flight.x0 + (flight.x1 - flight.x0) * p;
    const y =
      flight.y0 +
      (flight.y1 - flight.y0) * p -
      Math.sin(raw * Math.PI) * flight.arcH;
    const slope = Math.cos(raw * Math.PI);
    const tilt = (flight.dir === "to-bunny" ? -1 : 1) * slope * 15;
    const fade = raw < 0.08 ? raw / 0.08 : raw > 0.92 ? (1 - raw) / 0.08 : 1;

    flight.lastX = x;
    flight.lastY = y;

    letter.style.opacity = `${fade.toFixed(3)}`;
    letter.style.transform = `translate3d(${(x - flight.letterW * 0.5).toFixed(1)}px, ${(y - flight.letterH * 0.5).toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

    if (raw > 0.14 && raw < 0.86 && flight.elapsed - flight.lastTrail > 320) {
      flight.lastTrail = flight.elapsed;
      popHearts(x, y, 1);
    }

    if (raw >= 1) {
      flying = false;
      letter.style.opacity = "0";
      const receiver = flight.dir === "to-bunny" ? bunny : bear;
      const rr = receiver.getBoundingClientRect();
      triggerBlush(receiver, rr.left + rr.width * 0.5, rr.top + 8);
      nextDir = flight.dir === "to-bunny" ? "to-bear" : "to-bunny";
      nextThrowTimer = scheduleTimer(() => {
        nextThrowTimer = undefined;
        launchLetter(nextDir);
      }, 2400);
    }
  };

  const launchLetter = (dir: "to-bunny" | "to-bear") => {
    if (still || flying) return;
    clearPendingThrow();
    const bearRect = bear.getBoundingClientRect();
    const bunnyRect = bunny.getBoundingClientRect();
    if (bearRect.width === 0 || bunnyRect.width === 0) {
      nextThrowTimer = scheduleTimer(() => {
        nextThrowTimer = undefined;
        launchLetter(dir);
      }, 600);
      return;
    }

    const fromBear = dir === "to-bunny";
    const x0 = fromBear
      ? bearRect.left + bearRect.width * 0.78
      : bunnyRect.left + bunnyRect.width * 0.22;
    const x1 = fromBear
      ? bunnyRect.left + bunnyRect.width * 0.22
      : bearRect.left + bearRect.width * 0.78;
    const y0 = fromBear
      ? bearRect.top + bearRect.height * 0.62
      : bunnyRect.top + bunnyRect.height * 0.66;
    const y1 = fromBear
      ? bunnyRect.top + bunnyRect.height * 0.66
      : bearRect.top + bearRect.height * 0.62;
    const span = Math.abs(x1 - x0);
    const letterW = innerWidth <= 560 ? 26 : 34;

    flight = {
      x0,
      y0,
      x1,
      y1,
      arcH: Math.min(62, Math.max(38, span * 0.085)),
      duration: Math.max(1500, Math.min(2800, span * 3.1)),
      elapsed: 0,
      lastTrail: 0,
      letterW,
      letterH: letterW * (28 / 38),
      lastX: x0,
      lastY: y0,
      dir,
    };

    triggerToss(fromBear ? bear : bunny);
    flying = true;
    lastFrame = 0;
    raf = requestAnimationFrame(stepFlight);
  };

  if (!still) {
    nextThrowTimer = scheduleTimer(() => {
      nextThrowTimer = undefined;
      launchLetter("to-bunny");
    }, 900);
  }

  let lastLetterPop = 0;
  const hit = (r: DOMRect, x: number, y: number, pad: number) =>
    r.width > 0 &&
    x >= r.left - pad &&
    x <= r.right + pad &&
    y >= r.top - pad &&
    y <= r.bottom + pad;

  const onInteract = (e: PointerEvent) => {
    if (still || e.clientY < innerHeight - 130) return;

    const bearRect = bear.getBoundingClientRect();
    if (hit(bearRect, e.clientX, e.clientY, 10)) {
      triggerBlush(
        bear,
        bearRect.left + bearRect.width * 0.5,
        bearRect.top + 8,
      );
      if (!flying) launchLetter("to-bunny");
      return;
    }

    const bunnyRect = bunny.getBoundingClientRect();
    if (hit(bunnyRect, e.clientX, e.clientY, 10)) {
      triggerBlush(
        bunny,
        bunnyRect.left + bunnyRect.width * 0.5,
        bunnyRect.top + 10,
      );
      if (!flying) launchLetter("to-bear");
      return;
    }

    if (
      flying &&
      performance.now() - lastLetterPop > 450 &&
      Math.hypot(e.clientX - flight.lastX, e.clientY - flight.lastY) < 34
    ) {
      lastLetterPop = performance.now();
      popHearts(flight.lastX, flight.lastY, 2);
    }
  };

  addEventListener("pointermove", onInteract, { passive: true });
  addEventListener("pointerdown", onInteract, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    clearPendingThrow();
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
