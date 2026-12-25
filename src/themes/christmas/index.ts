import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer } from "../shared/mount";
import { paradeSvg, treeSvg } from "./artwork";
import css from "./christmas.css?raw";

/**
 * Christmas — a cozy bottom-edge storybook scene matching Snow season's craft:
 * a decorated pine tree with wrapped presents tucked in the bottom-left corner,
 * a trotting Rudolph reindeer pulling a present-loaded sleigh in a calm loop
 * along a frosted snow horizon (passing cleanly behind the signpost), and
 * sparse quiet snowflakes. Brushing or tapping the reindeer makes it prance;
 * brushing or tapping the tree gives it a twinkling rustle.
 */
function start(): () => void {
  const layer = createLayer("confetti-xmas");

  const snow = document.createElement("div");
  snow.className = "confetti-xmas-snow";
  const flakeCount = Math.min(22, Math.max(12, Math.floor(innerWidth / 62)));
  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    flake.style.setProperty("--near", `${Math.random()}`);
    flake.style.setProperty("--start", `${Math.random() * -34}s`);
    snow.append(flake);
  }

  const ground = document.createElement("div");
  ground.className = "confetti-xmas-ground";

  const parade = document.createElement("div");
  parade.className = "confetti-xmas-parade";
  const paradeInner = document.createElement("div");
  paradeInner.className = "confetti-xmas-parade-inner";
  paradeInner.innerHTML = paradeSvg;
  parade.append(paradeInner);

  const tree = document.createElement("div");
  tree.className = "confetti-xmas-tree";
  tree.innerHTML = treeSvg;

  layer.append(snow, ground, parade, tree);
  document.body.append(layer);

  let hopTimer: ReturnType<typeof setTimeout> | undefined;
  let shimmerTimer: ReturnType<typeof setTimeout> | undefined;

  const hit = (rect: DOMRect, x: number, y: number, pad: number) =>
    rect.width > 0 &&
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad;

  const onInteract = (e: PointerEvent) => {
    if (e.clientY < innerHeight - 135) return;

    if (
      hopTimer === undefined &&
      hit(parade.getBoundingClientRect(), e.clientX, e.clientY, 16)
    ) {
      paradeInner.classList.add("hop");
      hopTimer = setTimeout(() => {
        hopTimer = undefined;
        paradeInner.classList.remove("hop");
      }, 580);
    }

    if (
      shimmerTimer === undefined &&
      hit(tree.getBoundingClientRect(), e.clientX, e.clientY, 10)
    ) {
      tree.classList.add("shimmer");
      shimmerTimer = setTimeout(() => {
        shimmerTimer = undefined;
        tree.classList.remove("shimmer");
      }, 640);
    }
  };

  addEventListener("pointermove", onInteract, { passive: true });
  addEventListener("pointerdown", onInteract, { passive: true });

  return () => {
    if (hopTimer !== undefined) clearTimeout(hopTimer);
    if (shimmerTimer !== undefined) clearTimeout(shimmerTimer);
    removeEventListener("pointermove", onInteract);
    removeEventListener("pointerdown", onInteract);
    layer.remove();
  };
}

export const christmas: Theme = {
  id: "christmas",
  name: "Christmas",
  greeting: "Merry Christmas!",
  when: "Dec 24 – Dec 25",
  accent: "#dc2626",
  runsOn: schedule.christmas,
  css,
  start,
};
