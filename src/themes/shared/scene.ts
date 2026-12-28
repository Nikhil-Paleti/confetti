// Runs a drawn theme: its two canvases, its clock, and the mouse and fingers.
import { isDarkMode } from "./canvas";
import { font } from "./board";
import type { Stage, Surface } from "./draw";
import { prefersReducedMotion } from "./mount";

export interface Scene {
  /** Where the close button is drawn. */
  close: { x: number; y: number };
  /** Moves everything on by `dt` seconds, always a 60th of one. */
  step(dt: number, time: number): void;
  /**
   * Draws solid things on `c`, and light and powder on `air`, which blends
   * with the page's own colors.
   */
  draw(
    c: CanvasRenderingContext2D,
    air: CanvasRenderingContext2D,
    time: number,
  ): void;
  /** Sets the scene up for visitors who prefer reduced motion. */
  pose(): void;
  move?(x: number, y: number, fromX: number, fromY: number): void;
  down?(x: number, y: number): void;
  /** The mouse button or the finger was lifted. */
  up?(): void;
  leave?(): void;
  /**
   * Whether something to press is here, so it isn't the page's text. It can
   * name the cursor to show.
   */
  hand?(x: number, y: number): boolean | string;
  /** Whether a finger that starts here drags something, not the page. */
  holds?(x: number, y: number): boolean;
}

export interface SceneOptions {
  /** Fonts to wait for, besides the sign's. */
  fonts?: () => Promise<unknown>;
}

const STEP = 1 / 60;
/** What a phone's address bar can add to the height of the window. */
const BAR = 160;
/** The page's own things to press. They always win over the theme. */
const PRESSABLE =
  "a, button, input, select, textarea, label, summary, video, audio, iframe, [role=button], [contenteditable]";

function size(
  el: HTMLCanvasElement,
  w: number,
  h: number,
  scale: number,
): Surface | undefined {
  el.width = Math.max(1, Math.ceil(w * scale));
  el.height = Math.max(1, Math.ceil(h * scale));
  const c = el.getContext("2d");
  c?.scale(scale, scale);
  return c ? { el, c, w, h } : undefined;
}

/**
 * Turns a function that makes a scene for a window into a theme's `start`.
 * The scene is made again for a new window size or for dark mode.
 */
export function startScene(
  make: (stage: Stage) => Scene,
  { fonts }: SceneOptions = {},
): (sign: HTMLElement) => () => void {
  return (sign) => {
    const root = document.documentElement;
    const still = prefersReducedMotion();
    const touch = matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = () => root.clientWidth || innerWidth;
    // Each goes on the page by itself: inside anything else, the first one
    // couldn't blend with the page.
    const [airEl, thingsEl] = ["confetti-blend", "confetti-things"].map(
      (name) => {
        const el = document.createElement("canvas");
        el.className = `confetti-canvas confetti-scene ${name}`;
        el.setAttribute("aria-hidden", "true");
        document.body.append(el);
        return el;
      },
    ) as [HTMLCanvasElement, HTMLCanvasElement];
    // Not before the scene is there to go with it.
    sign.style.visibility = "hidden";

    let scene: Scene | undefined;
    let W = 0;
    let H = 0;
    let time = 0;
    let frame = 0;
    let paint = () => {};
    // Where the mouse or finger was last.
    let at: [x: number, y: number] | undefined;
    let held = false;

    const run = () => {
      let last: number | undefined;
      let left = 0;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        // After a while in another tab, go on from where it was.
        left = Math.min(
          left + (now - (last ?? now - 1000 * STEP)) / 1000,
          0.05,
        );
        last = now;
        let moved = false;
        while (left >= STEP - 0.0005) {
          time += STEP;
          left -= STEP;
          scene!.step(STEP, time);
          moved = true;
        }
        if (moved) paint();
      };
      frame = requestAnimationFrame(tick);
    };

    const build = () => {
      cancelAnimationFrame(frame);
      W = width();
      H = innerHeight;
      time = 0;
      at = undefined;
      held = false;
      // Room above the window, for when a phone's address bar slides away.
      const above = touch ? BAR : 0;
      const air = size(airEl, W, H + above, 1);
      const things = size(thingsEl, W, H + above, dpr);
      sign.style.removeProperty("visibility");
      if (!air || !things) return;
      for (const { el } of [air, things]) {
        el.style.width = `${W}px`;
        el.style.height = `${H + above}px`;
      }
      scene = make({
        W,
        H,
        dark: isDarkMode(),
        phone: W < 600,
        dpr,
        canvas: (w, h, scale = dpr) =>
          size(document.createElement("canvas"), w, h, scale)!,
      });
      paint = () => {
        for (const { c } of [air, things]) {
          c.clearRect(0, 0, W, H + above);
          c.save();
          c.translate(0, above);
        }
        scene!.draw(things.c, air.c, time);
        for (const { c } of [air, things]) c.restore();
      };
      sign.classList.add("is-drawn");
      sign.style.setProperty("--close-x", `${scene.close.x}px`);
      sign.style.setProperty("--close-y", `${H - scene.close.y}px`);
      if (still) {
        scene.pose();
        paint();
      } else run();
    };

    // The scene stands on the bottom of the window.
    const spot = (e: { clientX: number; clientY: number }) =>
      [e.clientX, e.clientY - (innerHeight - H)] as const;
    const isPage = (e: Event) =>
      e.target instanceof Element && !!e.target.closest(PRESSABLE);

    const onMove = (e: PointerEvent) => {
      if (!scene || (!held && e.pointerType !== "mouse")) return;
      const [x, y] = spot(e);
      scene.move?.(x, y, at?.[0] ?? x, at?.[1] ?? y);
      at = [x, y];
      if (e.pointerType !== "mouse") return;
      const hand = scene.hand?.(x, y);
      root.style.cursor = hand === true ? "pointer" : hand || "";
    };
    const onDown = (e: PointerEvent) => {
      if (!scene || e.button || isPage(e)) return;
      const [x, y] = spot(e);
      if (!at || e.pointerType !== "mouse") scene.move?.(x, y, x, y);
      at = [x, y];
      held = true;
      // Dragging something of the theme's doesn't select the page's text.
      if (scene.hand?.(x, y)) root.classList.add("confetti-busy");
      scene.down?.(x, y);
    };
    const onUp = (e: PointerEvent) => {
      if (!held) return;
      held = false;
      root.classList.remove("confetti-busy");
      scene?.up?.();
      if (e.pointerType === "mouse") return;
      at = undefined;
      scene?.leave?.();
    };
    const onTouch = (e: TouchEvent) => {
      const finger = e.touches[0];
      if (!finger || e.touches.length > 1 || isPage(e)) return;
      if (scene?.holds?.(...spot(finger)) && e.cancelable) e.preventDefault();
    };
    const onLeave = () => {
      if (held) return;
      at = undefined;
      scene?.leave?.();
    };

    let wait: ReturnType<typeof setTimeout> | undefined;
    const buildSoon = () => {
      clearTimeout(wait);
      wait = setTimeout(build, 150);
    };
    const onResize = () => {
      const bar = touch && Math.abs(innerHeight - H) < BAR;
      if (width() !== W || (innerHeight !== H && !bar)) buildSoon();
    };

    const dark = matchMedia("(prefers-color-scheme: dark)");
    const colors = new MutationObserver(buildSoon);
    let stopped = false;
    const ready = async () => {
      await Promise.allSettled([
        document.fonts?.load(font(600, 15)),
        fonts?.(),
      ]);
      if (stopped) return;
      build();
      addEventListener("resize", onResize);
      dark.addEventListener?.("change", buildSoon);
      colors.observe(root, { attributeFilter: ["data-theme"] });
      if (still) return;
      addEventListener("pointermove", onMove, { passive: true });
      addEventListener("pointerdown", onDown, { passive: true });
      addEventListener("pointerup", onUp);
      addEventListener("pointercancel", onUp);
      root.addEventListener("pointerleave", onLeave);
      // Only for themes with something to drag, since it can slow scrolling.
      if (scene?.holds)
        addEventListener("touchstart", onTouch, { passive: false });
    };
    void ready();

    return () => {
      stopped = true;
      clearTimeout(wait);
      cancelAnimationFrame(frame);
      removeEventListener("resize", onResize);
      dark.removeEventListener?.("change", buildSoon);
      colors.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      removeEventListener("touchstart", onTouch);
      root.style.removeProperty("cursor");
      root.classList.remove("confetti-busy");
      sign.classList.remove("is-drawn");
      sign.style.removeProperty("visibility");
      airEl.remove();
      thingsEl.remove();
    };
  };
}
