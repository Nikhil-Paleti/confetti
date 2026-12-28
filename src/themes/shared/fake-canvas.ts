// For tests: jsdom has no canvas to draw on.
import { vi } from "vitest";

/** Gives every canvas a context that takes any call and draws nothing. */
export function fakeCanvas(): void {
  const pixels = (w: number, h: number) => ({
    data: new Uint8ClampedArray(w * h * 4),
    width: w,
    height: h,
  });
  const answers: Record<string, unknown> = {
    globalAlpha: 1,
    createImageData: pixels,
    getImageData: (_x: number, _y: number, w: number, h: number) =>
      pixels(w, h),
    measureText: (text: string) => ({ width: text.length * 8 }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    isPointInPath: () => false,
  };
  for (const kind of ["Linear", "Radial", "Conic"])
    answers[`create${kind}Gradient`] = () => ({ addColorStop() {} });
  HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({ ...answers } as Record<string, unknown>, {
      get: (kept, name: string) => (name in kept ? kept[name] : () => {}),
    });
  } as unknown as HTMLCanvasElement["getContext"];
  vi.stubGlobal(
    "Path2D",
    class {
      constructor() {
        return new Proxy(this, { get: () => () => {} });
      }
    },
  );
}

/** Moves or presses the mouse at a spot in the window. */
export function mouse(
  type: "pointermove" | "pointerdown" | "pointerup",
  clientX: number,
  clientY: number,
  target: Element = document.body,
  pointerType = "mouse",
): void {
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerType, clientX, clientY }),
  );
}
