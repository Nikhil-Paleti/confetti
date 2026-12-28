export type RGB = readonly [number, number, number];

export function rgba([r, g, b]: RGB, a = 1): string {
  const alpha = Math.max(0, Math.min(1, a)).toFixed(3);
  return `rgba(${r | 0},${g | 0},${b | 0},${alpha})`;
}

export function isDarkMode(): boolean {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export interface CanvasHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  getSize: () => { width: number; height: number };
  resize: () => void;
  onResize: (cb: () => void) => () => void;
}

/**
 * Creates a full-viewport high-DPI transparent canvas hidden from screen
 * readers and mouse hits. Safely returns `ctx: null` in jsdom.
 */
export function createCanvas(className = "confetti-canvas"): CanvasHandle {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");

  const ctx =
    typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
  let width = innerWidth;
  let height = innerHeight;

  const resize = () => {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const onResize = (cb: () => void) => {
    const handler = () => {
      resize();
      cb();
    };
    addEventListener("resize", handler);
    return () => removeEventListener("resize", handler);
  };

  return {
    canvas,
    ctx,
    getSize: () => ({ width, height }),
    resize,
    onResize,
  };
}
