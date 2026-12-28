// Light snow over the page, piling up around four characters along the bottom
// of the window.
import type { Theme } from "..";
import { schedule } from "../schedule";
import { createLayer } from "../shared/mount";
import { characters } from "./characters";
import { HAND, holdSign } from "./sign";
import css from "./snow.css?raw";

/** How deep the snow gets, 0 to 1, at 64 spots across the window: low mounds. */
const FULL = Array.from(
  { length: 64 },
  (_, i) => 0.62 + 0.2 * Math.sin(i / 7 + 0.6) + 0.18 * Math.sin(i / 14 + 3.8),
);

/**
 * Piles the snow up along the bottom of the window. Each flake that lands
 * lifts it a little around a random spot, less the deeper it is there.
 * The four characters stand on the pile and settle into it as snow builds or
 * gets brushed aside by the mouse. The first, the snowman, holds the sign.
 */
function pile(layer: HTMLElement, sign: HTMLElement): () => void {
  const [air, cast] = layer.children as HTMLCollectionOf<HTMLElement>;
  const flakes = air!.childElementCount;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let depths = FULL.map((full) => (still ? full : full * 0.12));
  const drift = document.createElement("div");
  drift.className = "confetti-snow-pile";
  air!.append(drift);
  // Where the pile lies. Measured here, so that the mouse needs no layout work.
  let box: DOMRect;
  const draw = () => {
    // The snow below this line, and the characters above it.
    const top = depths.map(
      (d, i) => `${(i / 63) * 100}% calc(100% - ${d} * var(--pile))`,
    );
    drift.style.clipPath = `polygon(0 100%, ${top}, 100% 100%)`;
    cast!.style.clipPath = `polygon(0 0, ${top}, 100% 0)`;
    drift.style.setProperty("--deepest", `${Math.max(...depths)}`);
  };
  const settle = () => {
    draw();
    box = drift.getBoundingClientRect();
    const width = box.width || 1;
    // Which of the 64 spots is this far along a character, 0 to 1.
    const spot = (who: HTMLElement, part: number) => {
      const x = who.offsetLeft + part * who.offsetWidth;
      return Math.max(0, Math.min(63, Math.round((x / width) * 63)));
    };
    const animals = layer.querySelectorAll("b");
    for (const who of animals) {
      // The lowest snow under its feet, so none hangs over a cleared spot.
      const under = depths.slice(spot(who, 0.25), spot(who, 0.75) + 1);
      who.style.setProperty("--depth", `${Math.min(...under)}`);
    }
    // The sign goes up and down with the snowman, and its post ends in the
    // snow beside him.
    const snowman = animals[0]!;
    const depth = snowman.style.getPropertyValue("--depth");
    sign.style.setProperty("--depth", depth);
    sign.style.setProperty("--beside", `${depths[spot(snowman, HAND)]}`);
    sign.style.setProperty("--pace", layer.style.getPropertyValue("--pace"));
  };
  settle();

  let wait: ReturnType<typeof setTimeout> | undefined;
  const settleSoon = () => {
    wait ??= setTimeout(() => {
      wait = undefined;
      settle();
    }, 100);
  };
  addEventListener("resize", settleSoon);
  const onFlake = (event: AnimationEvent) => {
    if (event.animationName !== "confetti-snow-fall") return;
    const x = Math.random();
    (event.target as HTMLElement).style.setProperty("--x", `${x * 100}%`);
    layer.style.removeProperty("--pace");
    depths = depths.map((depth, i) => {
      const near = Math.exp(-((i - x * 63) ** 2) / 18);
      return depth + (5 / flakes) * near * (FULL[i]! - depth);
    });
    settle();
  };
  layer.addEventListener("animationiteration", onFlake);

  let brush: ((event: PointerEvent) => void) | undefined;
  // Nothing refills a still pile, and a finger is there to scroll or press.
  if (!still) {
    let last: number | undefined;
    brush = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
      const from = last ?? x;
      const spot = Math.round(((x - box.left) / box.width) * 63);
      last = undefined;
      if (pointerType !== "mouse") return;
      if (y < box.bottom - (FULL[spot] ?? 0) * box.height) return;
      last = x;
      depths = depths.map((depth, i) => {
        const at = box.left + (i / 63) * box.width;
        // How far the mouse stayed from here since it last moved.
        const gap = Math.max(Math.min(x, from) - at, at - Math.max(x, from), 0);
        return Math.min(depth, FULL[i]! * (1 - Math.exp(-(gap ** 2) / 2500)));
      });
      layer.style.setProperty("--pace", "0.2s");
      draw();
      settleSoon();
    };
    addEventListener("pointermove", brush, { passive: true, capture: true });
  }

  return () => {
    if (wait !== undefined) clearTimeout(wait);
    removeEventListener("resize", settleSoon);
    layer.removeEventListener("animationiteration", onFlake);
    if (brush) {
      removeEventListener("pointermove", brush, { capture: true });
    }
  };
}

/** Starts the snow, for this theme and those that add to it. */
export function startSnow(sign: HTMLElement): () => void {
  const layer = createLayer("confetti-snow");
  layer.innerHTML = `<div class="confetti-snow-air"></div><div class="confetti-snow-cast">${characters}</div>`;
  for (let i = 0; i < innerWidth / 20; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    // 0 is far away: small, faint and slow. 1 is near.
    flake.style.setProperty("--near", `${Math.random()}`);
    // Part of the way down already, so the page opens with snow in the air.
    flake.style.setProperty("--start", `${Math.random() * -30}s`);
    layer.firstElementChild!.append(flake);
  }
  document.body.append(layer);
  const stopPile = pile(layer, sign);
  const stopSign = holdSign(layer, sign);

  return () => {
    stopPile();
    stopSign();
    layer.remove();
  };
}

export const snow: Theme = {
  id: "snow",
  name: "Snow season",
  greeting: "Happy holidays!",
  when: "Nov – Jan 10",
  accent: "#38bdf8",
  runsOn: schedule.snow,
  css,
  start: startSnow,
};
