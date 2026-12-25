import { covered } from "./duck";
import { prefersReducedMotion } from "./mount";

/** Default gentle rolling mound profile across 64 horizontal sample points. */
export const DEFAULT_MOUNDS = Array.from(
  { length: 64 },
  (_, i) => 0.62 + 0.2 * Math.sin(i / 7 + 0.6) + 0.18 * Math.sin(i / 14 + 3.8),
);

export interface DriftOptions {
  /** Root layer holding the falling particles and drift polygon. */
  layer: HTMLElement;
  /** Separate foreground cast layer holding the 4 characters (no blend washout). */
  cast: HTMLElement;
  /** CSS animation name whose iteration signals a landed particle. */
  fallAnimation: string;
  /** Target mound profile (64 values, 0..1). Defaults to Snow's rolling mounds. */
  profile?: readonly number[];
  /** Optional hook fired while brushing the drift with a mouse (e.g. kick up leaves/gulal). */
  onBrush?: (clientX: number, clientY: number, spotIndex: number) => void;
}

/**
 * Interactive 64-point bottom accumulation & mouse-brushing engine modeled
 * directly on Snow's drift:
 * - Falling particles raise the mound where they land.
 * - Moving a mouse through the bottom clears a smooth Gaussian trough.
 * - Characters stand on the current `--depth` under their feet and duck behind
 *   scrolling page content via `covered()`.
 */
export function attachDrift({
  layer,
  cast,
  fallAnimation,
  profile = DEFAULT_MOUNDS,
  onBrush,
}: DriftOptions): () => void {
  const particles = Math.max(1, layer.childElementCount);
  const still = prefersReducedMotion();
  let depths = profile.map((full) => (still ? full : full * 0.18));

  const drift = document.createElement("div");
  drift.className = "confetti-drift";
  layer.append(drift);

  let box = drift.getBoundingClientRect();

  const draw = () => {
    const top = depths.map((d, i) => `${(i / 63) * 100}% ${(1 - d) * 100}%`);
    drift.style.clipPath = `polygon(0 100%, ${top}, 100% 100%)`;
    drift.style.setProperty("--deepest", `${Math.max(...depths)}`);
  };

  const settle = () => {
    draw();
    box = drift.getBoundingClientRect();
    const width = box.width || innerWidth || 1;
    for (const who of cast.querySelectorAll<HTMLElement>("b")) {
      const spot = (part: number) =>
        Math.max(
          0,
          Math.min(
            63,
            Math.round(
              ((who.offsetLeft + part * who.offsetWidth) / width) * 63,
            ),
          ),
        );
      const under = depths.slice(spot(0.25), spot(0.75) + 1);
      who.style.setProperty(
        "--depth",
        `${Math.min(...(under.length ? under : [0.2]))}`,
      );
      who.classList.toggle("down", covered(who.getBoundingClientRect()));
    }
  };
  settle();

  let wait: ReturnType<typeof setTimeout> | undefined;
  const settleSoon = () => {
    wait ??= setTimeout(() => {
      wait = undefined;
      settle();
    }, 60);
  };

  addEventListener("scroll", settleSoon, { passive: true, capture: true });
  addEventListener("resize", settleSoon);

  const onLand = (event: AnimationEvent) => {
    if (event.animationName !== fallAnimation) return;
    const x = Math.random();
    (event.target as HTMLElement).style.setProperty("--x", `${x * 100}%`);
    layer.style.removeProperty("--pace");
    cast.style.removeProperty("--pace");
    depths = depths.map((depth, i) => {
      const near = Math.exp(-((i - x * 63) ** 2) / 18);
      return depth + (5 / particles) * near * (profile[i]! - depth);
    });
    settle();
  };
  layer.addEventListener("animationiteration", onLand);

  let brush: ((e: PointerEvent) => void) | undefined;
  if (!still) {
    let last: number | undefined;
    let lastBurst = 0;
    brush = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
      const from = last ?? x;
      const width = box.width || innerWidth || 1;
      const spot = Math.max(
        0,
        Math.min(63, Math.round(((x - box.left) / width) * 63)),
      );
      last = undefined;
      if (pointerType !== "mouse") return;
      if (y < box.bottom - (profile[spot] ?? 0) * box.height - 10) return;
      last = x;
      const before = depths[spot] ?? 0;
      depths = depths.map((depth, i) => {
        const at = box.left + (i / 63) * width;
        const gap = Math.max(Math.min(x, from) - at, at - Math.max(x, from), 0);
        return Math.min(
          depth,
          profile[i]! * (1 - Math.exp(-(gap ** 2) / 2500)),
        );
      });
      layer.style.setProperty("--pace", "0.2s");
      cast.style.setProperty("--pace", "0.2s");
      draw();
      settleSoon();

      const now = Date.now();
      if (onBrush && before > 0.08 && now - lastBurst > 55) {
        lastBurst = now;
        onBrush(x, y, spot);
      }
    };
    addEventListener("pointermove", brush, { passive: true, capture: true });
  }

  return () => {
    if (wait !== undefined) clearTimeout(wait);
    removeEventListener("scroll", settleSoon, { capture: true });
    removeEventListener("resize", settleSoon);
    layer.removeEventListener("animationiteration", onLand);
    if (brush) {
      removeEventListener("pointermove", brush, { capture: true });
    }
  };
}
