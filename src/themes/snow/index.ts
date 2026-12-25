// Light snow over the page, piling up around a few characters along the bottom
// of the window, with a snow-dusted wooden sign greeting visitors.
import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { covered } from "../shared/duck";
import { createLayer, createSign } from "../shared/mount";
import { characters } from "./characters";
import snowCss from "./snow.css?raw";

/** How deep the snow gets, 0 to 1, at 64 spots across the window: low mounds. */
const FULL = Array.from(
  { length: 64 },
  (_, i) => 0.62 + 0.2 * Math.sin(i / 7 + 0.6) + 0.18 * Math.sin(i / 14 + 3.8),
);

/**
 * Piles the snow up along the bottom of the window. Each flake that lands
 * lifts it a little around a random spot, less the deeper it is there.
 * The characters and signpost stand on it, and duck into it while the page
 * covers them. A mouse that moves through it brushes it aside, and the flakes
 * refill it.
 */
function pile(layer: HTMLElement, signWrap: HTMLElement): () => void {
  const flakes = layer.childElementCount;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let depths = FULL.map((full) => (still ? full : full * 0.12));
  layer.insertAdjacentHTML("beforeend", characters);
  const drift = document.createElement("div");
  layer.append(drift);
  // Where the pile lies. Measured here, so that the mouse needs no layout work.
  let box: DOMRect;
  const draw = () => {
    const top = depths.map((d, i) => `${(i / 63) * 100}% ${(1 - d) * 100}%`);
    drift.style.clipPath = `polygon(0 100%, ${top}, 100% 100%)`;
    drift.style.setProperty("--deepest", `${Math.max(...depths)}`);
  };
  const settle = () => {
    draw();
    box = drift.getBoundingClientRect();
    const width = box.width || 1;
    const spotFor = (el: HTMLElement, part: number) =>
      Math.max(
        0,
        Math.min(
          63,
          Math.round(((el.offsetLeft + part * el.offsetWidth) / width) * 63),
        ),
      );
    for (const who of layer.querySelectorAll("b")) {
      const under = depths.slice(spotFor(who, 0.25), spotFor(who, 0.75) + 1);
      who.style.setProperty("--depth", `${Math.min(...under)}`);
      who.classList.toggle("down", covered(who.getBoundingClientRect()));
    }
    const signUnder = depths.slice(
      spotFor(signWrap, 0.25),
      spotFor(signWrap, 0.75) + 1,
    );
    signWrap.style.setProperty(
      "--depth",
      `${Math.min(...(signUnder.length ? signUnder : [0.2]))}`,
    );
    signWrap.classList.toggle(
      "down",
      covered(signWrap.getBoundingClientRect()),
    );
  };
  settle();
  // Ten times a second at most, so scrolling stays light.
  let wait: ReturnType<typeof setTimeout> | undefined;
  const settleSoon = () => {
    wait ??= setTimeout(() => {
      wait = undefined;
      settle();
    }, 100);
  };
  addEventListener("scroll", settleSoon, { passive: true, capture: true });
  addEventListener("resize", settleSoon);
  const onFlake = (event: AnimationEvent) => {
    if (event.animationName !== "confetti-snow-fall") return;
    const x = Math.random();
    (event.target as HTMLElement).style.setProperty("--x", `${x * 100}%`);
    layer.style.removeProperty("--pace");
    signWrap.style.removeProperty("--pace");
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
      signWrap.style.setProperty("--pace", "0.2s");
      draw();
      settleSoon();
    };
    addEventListener("pointermove", brush, { passive: true, capture: true });
  }

  return () => {
    if (wait !== undefined) clearTimeout(wait);
    removeEventListener("scroll", settleSoon, { capture: true });
    removeEventListener("resize", settleSoon);
    layer.removeEventListener("animationiteration", onFlake);
    if (brush) {
      removeEventListener("pointermove", brush, { capture: true });
    }
  };
}

function start(): () => void {
  const layer = createLayer("confetti-snow");
  for (let i = 0; i < innerWidth / 20; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    // 0 is far away: small, faint and slow. 1 is near.
    flake.style.setProperty("--near", `${Math.random()}`);
    // Part of the way down already, so the page opens with snow in the air.
    flake.style.setProperty("--start", `${Math.random() * -30}s`);
    layer.append(flake);
  }

  const cast = createLayer("confetti-cast confetti-snow-cast");
  const signWrap = document.createElement("div");
  signWrap.className = "confetti-snow-sign-wrap";
  signWrap.append(createSign("Happy holidays!", "confetti-snow-sign"));
  cast.append(signWrap);

  document.body.append(layer, cast);
  const stopPile = pile(layer, signWrap);

  return () => {
    stopPile();
    layer.remove();
    cast.remove();
  };
}

export const snow: Theme = {
  id: "snow",
  name: "Snow season",
  greeting: "Happy holidays!",
  when: "Nov – Jan 10",
  accent: "#38bdf8",
  runsOn: schedule.snow,
  css: `${baseCss}\n${snowCss}`,
  start,
};
