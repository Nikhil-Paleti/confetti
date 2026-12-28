import { covered } from "../shared/covered";
import { prefersReducedMotion } from "../shared/mount";

/** When each one goes up, in milliseconds after the page opens. */
const SHOW = [500, 1500, 2600, 3500, 4600, 5600, 6200];

/** The colors of each one's outer and inner rays, from the animals. */
const COLORS = [
  ["#ff4f87", "#fb8a00"],
  ["#2f74fa", "#00a5c6"],
  ["#fb8a00", "#e9363d"],
  ["#8351f6", "#ff4f87"],
  ["#119d58", "#00a5c6"],
] as const;

/** `count` rays from the middle, each drooping a little at its end. */
function rays(count: number, reach: number, color: string): string {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    const [x, y] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
    const bend = `${0.7 * x} ${0.7 * y - 0.06 * reach}`;
    return `<path class="ray" pathLength="1" stroke="${color}" d="M0 0Q${bend} ${x} ${y + 0.16 * reach}"/>`;
  }).join("");
}

/** Sends one up from the snow, left and right in turn. */
function launch(layer: HTMLElement, turn: number): void {
  const reach =
    Math.min(64, Math.max(40, innerWidth / 20)) * (0.8 + 0.4 * Math.random());
  let x = 0;
  let y = 0;
  // It looks for a spot without text first.
  for (let tries = 0; tries < 20; tries++) {
    const across = ((turn % 2) + Math.random()) / 2;
    x = reach + (innerWidth - 2 * reach) * across;
    y = innerHeight * (0.3 + 0.4 * Math.random());
    const spot = new DOMRect(x - reach, y - reach, 2 * reach, 2 * reach);
    if (!covered(spot)) break;
  }
  const [outer, inner] = COLORS[turn % COLORS.length]!;
  layer.insertAdjacentHTML(
    "beforeend",
    `<svg class="firework" fill="none" style="left:${x}px;top:${y}px">
      <path class="rise" pathLength="1" stroke="${outer}" d="M0 ${innerHeight - y - 24}V0"/>
      ${rays(12, reach, outer)}${rays(8, 0.55 * reach, inner)}
    </svg>`,
  );
  const firework = layer.lastElementChild!;
  setTimeout(() => firework.remove(), 2800);
}

/** Plays the show once, in the snow's layer. Returns how to stop it. */
export function playFireworks(layer: HTMLElement): () => void {
  if (prefersReducedMotion()) return () => {};
  const timers = SHOW.map((at, turn) =>
    setTimeout(() => launch(layer, turn), at),
  );
  return () => timers.forEach(clearTimeout);
}
