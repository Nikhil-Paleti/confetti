import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer, prefersReducedMotion } from "../shared/mount";
import { petalSvg, treeAndShibaSvg } from "./artwork";
import css from "./spring.css?raw";

const SAMPLES = 64;
const POOL_SIZE = 24;
const MAX_TRANSIENT = 12;

/** Target petal bank depth (0–1): highest beneath the tree, soft ripples right. */
const FULL = Array.from({ length: SAMPLES }, (_, i) => {
  const t = i / (SAMPLES - 1);
  const underTree = 0.56 * Math.exp(-((t - 0.08) ** 2) / 0.032);
  const ripple =
    0.34 + 0.1 * Math.sin(i / 6 + 0.8) + 0.08 * Math.sin(i / 13 + 2.4);
  return Math.min(1, underTree + ripple);
});

const PETAL_COLORS: readonly string[] = [
  "light-dark(#f472b6, #f9a8d4)",
  "light-dark(#f9a8d4, #ec4899)",
  "light-dark(#fb7185, #fda4af)",
  "light-dark(#f7b2d1, #f472b6)",
];

interface Petal {
  el: HTMLElement;
  transient: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  roll: number;
  vRoll: number;
  swayPhase: number;
  scale: number;
  age: number;
  landed: boolean;
  fadeAge: number;
  maxOpacity: number;
}

/**
 * Spring & Cherry Blossoms — a grounded bottom-left sakura tree sheltering a
 * cozy Shiba Inu, blended notched petals shedding straight from the canopy on
 * a gentle rightward breeze, and a sage meadow verge topped with a Snow-style
 * brush-aside pink blossom drift.
 */
function start(): () => void {
  const layer = createLayer("confetti-spring");

  const meadow = document.createElement("div");
  meadow.className = "confetti-spring-meadow";

  const drift = document.createElement("div");
  drift.className = "confetti-spring-drift";

  const petalsLayer = document.createElement("div");
  petalsLayer.className = "confetti-spring-petals";

  const scene = document.createElement("div");
  scene.className = "confetti-spring-scene";
  scene.innerHTML = treeAndShibaSvg;

  layer.append(meadow, drift, petalsLayer, scene);
  document.body.append(layer);

  const still = prefersReducedMotion();
  let depths = FULL.map((f) => (still ? f : f * 0.48));
  let sceneRect = new DOMRect();
  let driftRect = new DOMRect();
  let viewW = innerWidth;
  let viewH = innerHeight;

  const drawDrift = () => {
    const top = depths.map(
      (d, i) => `${(i / (SAMPLES - 1)) * 100}% ${(1 - d) * 100}%`,
    );
    drift.style.clipPath = `polygon(0 100%, ${top}, 100% 100%)`;
    drift.style.setProperty("--deepest", `${Math.max(...depths)}`);
  };

  const measure = () => {
    viewW = innerWidth;
    viewH = innerHeight;
    sceneRect = scene.getBoundingClientRect();
    driftRect = drift.getBoundingClientRect();
  };

  drawDrift();
  measure();

  const timers = new Set<ReturnType<typeof setTimeout>>();
  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  const onResize = () => {
    if (resizeTimer !== undefined) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeTimer = undefined;
      measure();
      drawDrift();
    }, 100);
  };
  addEventListener("resize", onResize);

  if (still) {
    return () => {
      if (resizeTimer !== undefined) clearTimeout(resizeTimer);
      removeEventListener("resize", onResize);
      layer.remove();
    };
  }

  const makePetalEl = (colorIdx: number): HTMLElement => {
    const el = document.createElement("span");
    el.className = "confetti-spring-petal";
    el.innerHTML = petalSvg;
    el.style.setProperty(
      "--petal-color",
      PETAL_COLORS[colorIdx % PETAL_COLORS.length]!,
    );
    petalsLayer.append(el);
    return el;
  };

  const canopyOrigin = () => {
    if (sceneRect.width > 0) {
      return {
        x: sceneRect.left + sceneRect.width * (0.2 + Math.random() * 0.68),
        y: sceneRect.top + sceneRect.height * (0.22 + Math.random() * 0.3),
      };
    }
    const w = Math.min(156, Math.max(96, viewW * 0.125));
    return {
      x: 16 + Math.random() * w * 0.68,
      y: viewH - w * (0.48 + Math.random() * 0.22),
    };
  };

  const bankHeightAt = (x: number): number => {
    const bankH = driftRect.height > 0 ? driftRect.height : 24;
    const t = Math.max(0, Math.min(1, x / Math.max(1, viewW)));
    const idx = Math.round(t * (SAMPLES - 1));
    return bankH * (depths[idx] ?? 0.35);
  };

  const liftDriftAt = (x: number) => {
    const center = (x / Math.max(1, viewW)) * (SAMPLES - 1);
    drift.style.removeProperty("--pace");
    depths = depths.map((d, i) => {
      const near = Math.exp(-((i - center) ** 2) / 14);
      return Math.min(FULL[i]!, d + 0.055 * near * (FULL[i]! - d));
    });
    drawDrift();
  };

  const resetPetal = (p: Petal, origin?: { x: number; y: number }) => {
    const startPos = origin ?? canopyOrigin();
    p.x = startPos.x;
    p.y = startPos.y;
    p.vx = 0.8 + Math.random() * 1.45;
    p.vy = 0.08 + Math.random() * 0.22;
    p.rot = Math.random() * Math.PI * 2;
    p.vRot = (Math.random() - 0.5) * 0.04;
    p.tilt = Math.random() * Math.PI * 2;
    p.vTilt = 0.02 + Math.random() * 0.022;
    p.roll = Math.random() * Math.PI * 2;
    p.vRoll = 0.015 + Math.random() * 0.018;
    p.swayPhase = Math.random() * Math.PI * 2;
    p.scale = 0.86 + Math.random() * 0.42;
    p.age = 0;
    p.landed = false;
    p.fadeAge = 0;
    p.maxOpacity = 0.78 + Math.random() * 0.18;
  };

  const renderPetal = (p: Petal) => {
    const fadeIn = Math.min(1, p.age / 200);
    const fadeOut = p.landed ? Math.max(0, 1 - p.fadeAge / 260) : 1;
    const opacity = p.maxOpacity * fadeIn * fadeOut;
    const sx = Math.max(0.5, Math.abs(Math.cos(p.roll))) * p.scale;
    const sy = p.landed
      ? 0.52 * p.scale
      : Math.max(0.46, Math.abs(Math.cos(p.tilt))) * p.scale;

    p.el.style.opacity = `${opacity.toFixed(3)}`;
    p.el.style.transform = `translate3d(${(p.x - 6).toFixed(1)}px, ${(p.y - 5.2).toFixed(1)}px, 0) rotate(${p.rot.toFixed(2)}rad) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
  };

  const petals: Petal[] = [];
  let transientCount = 0;

  const advancePetal = (p: Petal, dtMs: number, now: number): boolean => {
    const step = dtMs / 16.67;
    p.age += dtMs;

    if (p.landed) {
      p.fadeAge += dtMs;
      if (p.fadeAge >= 260) return false;
      renderPetal(p);
      return true;
    }

    const gust = Math.sin(now * 0.001 + p.swayPhase) * 0.014 + 0.01;
    p.vx = Math.min(2.65, Math.max(0.45, p.vx + gust * step));
    p.vy = Math.min(0.58, p.vy + 0.004 * step);
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.rot += (p.vRot + p.vx * 0.008) * step;
    p.tilt += p.vTilt * step;
    p.roll += p.vRoll * step;

    if (p.x > viewW + 18) return false;

    const groundY = viewH - 3 - bankHeightAt(p.x);
    if (p.y >= groundY && p.vy > 0 && p.age > 220) {
      p.y = groundY;
      p.landed = true;
      p.fadeAge = 0;
      liftDriftAt(p.x);
    }

    renderPetal(p);
    return true;
  };

  for (let i = 0; i < POOL_SIZE; i++) {
    const p: Petal = {
      el: makePetalEl(i),
      transient: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vRot: 0,
      tilt: 0,
      vTilt: 0,
      roll: 0,
      vRoll: 0,
      swayPhase: 0,
      scale: 1,
      age: 0,
      landed: false,
      fadeAge: 0,
      maxOpacity: 0.85,
    };
    resetPetal(p);
    // Pre-seed staggered flight paths so petals sweep right across the floor on load.
    const preFrames = Math.floor((i / POOL_SIZE) * 320);
    for (let f = 0; f < preFrames; f++) {
      if (!advancePetal(p, 16.67, f * 16.67)) {
        resetPetal(p);
        break;
      }
    }
    petals.push(p);
  }

  const spawnBurst = (
    count: number,
    originFn: () => { x: number; y: number },
    upward = false,
  ) => {
    for (let i = 0; i < count; i++) {
      if (transientCount >= MAX_TRANSIENT) return;
      transientCount++;
      const p: Petal = {
        el: makePetalEl(Math.floor(Math.random() * PETAL_COLORS.length)),
        transient: true,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vRot: 0,
        tilt: 0,
        vTilt: 0,
        roll: 0,
        vRoll: 0,
        swayPhase: 0,
        scale: 1,
        age: 0,
        landed: false,
        fadeAge: 0,
        maxOpacity: 0.85,
      };
      resetPetal(p, originFn());
      if (upward) {
        p.vx = (Math.random() - 0.3) * 1.4;
        p.vy = -0.95 - Math.random() * 0.7;
      } else {
        p.vx = 0.55 + Math.random() * 1.05;
        p.vy = 0.1 + Math.random() * 0.45;
      }
      p.age = 80;
      petals.push(p);
    }
  };

  let raf = 0;
  let lastFrame = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) {
      lastFrame = now;
      return;
    }
    const dt = lastFrame ? Math.min(40, now - lastFrame) : 16.67;
    lastFrame = now;

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i]!;
      const alive = advancePetal(p, dt, now);
      if (!alive) {
        if (p.transient) {
          p.el.remove();
          petals.splice(i, 1);
          transientCount = Math.max(0, transientCount - 1);
        } else {
          resetPetal(p);
          renderPetal(p);
        }
      }
    }
  };

  raf = requestAnimationFrame(tick);

  let rustleTimer: ReturnType<typeof setTimeout> | undefined;
  let perkTimer: ReturnType<typeof setTimeout> | undefined;
  let lastBrushX: number | undefined;
  let lastLoft = 0;

  const onInteract = (e: PointerEvent) => {
    if (e.clientY < viewH - 180) {
      lastBrushX = undefined;
      return;
    }

    const { clientX: x, clientY: y } = e;
    const inSceneX = x >= sceneRect.left - 8 && x <= sceneRect.right + 8;

    // Tree canopy rustle & blossom shake
    if (
      rustleTimer === undefined &&
      inSceneX &&
      y >= sceneRect.top - 8 &&
      y <= sceneRect.top + sceneRect.height * 0.65
    ) {
      scene.classList.add("rustle");
      spawnBurst(5, canopyOrigin, false);
      rustleTimer = scheduleTimer(() => {
        rustleTimer = undefined;
        scene.classList.remove("rustle");
      }, 620);
    }

    // Cozy Shiba Inu perk, ear wiggle & rosy cheeks
    if (
      perkTimer === undefined &&
      x >= sceneRect.left + sceneRect.width * 0.45 &&
      x <= sceneRect.right + 8 &&
      y >= sceneRect.top + sceneRect.height * 0.52 &&
      y <= sceneRect.bottom + 6
    ) {
      scene.classList.add("perk");
      spawnBurst(
        2,
        () => ({
          x: sceneRect.left + sceneRect.width * 0.68,
          y: sceneRect.top + sceneRect.height * 0.56,
        }),
        true,
      );
      perkTimer = scheduleTimer(() => {
        perkTimer = undefined;
        scene.classList.remove("perk");
      }, 640);
    }

    // Snow-style mouse brush-aside across the bottom petal drift
    if (e.pointerType !== "mouse") return;
    if (driftRect.width <= 0 || y < driftRect.top - 6) {
      lastBrushX = undefined;
      return;
    }
    const from = lastBrushX ?? x;
    lastBrushX = x;
    depths = depths.map((depth, i) => {
      const at = driftRect.left + (i / (SAMPLES - 1)) * driftRect.width;
      const gap = Math.max(Math.min(x, from) - at, at - Math.max(x, from), 0);
      return Math.min(depth, FULL[i]! * (1 - Math.exp(-(gap ** 2) / 2200)));
    });
    drift.style.setProperty("--pace", "0.2s");
    drawDrift();

    const now = performance.now();
    if (now - lastLoft > 140) {
      lastLoft = now;
      spawnBurst(
        Math.random() < 0.5 ? 2 : 1,
        () => ({
          x: x + (Math.random() - 0.5) * 20,
          y: Math.min(viewH - 8, y),
        }),
        true,
      );
    }
  };

  addEventListener("pointermove", onInteract, { passive: true });
  addEventListener("pointerdown", onInteract, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    if (resizeTimer !== undefined) clearTimeout(resizeTimer);
    for (const id of timers) clearTimeout(id);
    timers.clear();
    removeEventListener("resize", onResize);
    removeEventListener("pointermove", onInteract);
    removeEventListener("pointerdown", onInteract);
    layer.remove();
  };
}

export const spring: Theme = {
  id: "spring",
  name: "Spring & Cherry Blossoms",
  greeting: "Happy Spring!",
  when: "Mar 20 – Apr 10",
  accent: "#f472b6",
  runsOn: schedule.spring,
  css,
  start,
};
