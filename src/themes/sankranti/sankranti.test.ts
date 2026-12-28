import { afterEach, expect, it, vi } from "vitest";
import { sankranti } from ".";

const strings: [number, number][] = [];

function begin(windowWidth: number, still = true) {
  vi.stubGlobal("innerWidth", windowWidth);
  vi.stubGlobal("matchMedia", () => ({ matches: still }));
  // jsdom lays nothing out: every animal is 64 wide, in the top left corner.
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(64);
  let from: [number, number] = [0, 0];
  const c = {
    moveTo: (x: number, y: number) => (from = [x, y]),
    // Of all that is stroked, only the strings are this thin.
    stroke: () => void (c.lineWidth === 1.2 && strings.push(from)),
    lineWidth: 0,
  };
  const context = new Proxy(c, {
    get: (o, key) => Reflect.get(o, key) ?? (() => {}),
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as never,
  );
  return sankranti.start(document.createElement("div")) as () => void;
}

afterEach(() => {
  strings.length = 0;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it("flies five kites, each from the end of an arm", () => {
  const stop = begin(1440);
  const paws = [...document.querySelectorAll(".confetti-cast .arm")].map(
    (arm) => {
      const [x, y, dx, dy] = arm
        .getAttribute("d")!
        .match(/-?[\d.]+/g)!
        .map(Number) as [number, number, number, number];
      const svg = arm.closest("svg")!.getAttribute("viewBox")!.split(" ");
      const [left, top, width] = svg.map(Number) as [number, number, number];
      const scale = 64 / width;
      return [(x + dx - left) * scale, (y + dy - top) * scale];
    },
  );
  expect(strings).toHaveLength(5);
  strings.forEach(([x, y], i) => {
    expect(x).toBeCloseTo(paws[i]![0]!);
    expect(y).toBeCloseTo(paws[i]![1]!);
  });
  stop();
  expect(document.body.children).toHaveLength(0);
});

it("flies only three in a narrow window", () => {
  begin(390);
  expect(strings).toHaveLength(3);
});

it("stays still for visitors who ask for less motion", () => {
  const frame = vi.fn();
  vi.stubGlobal("requestAnimationFrame", frame);
  begin(1440);
  expect(frame).not.toHaveBeenCalled();
  begin(1440, false);
  expect(frame).toHaveBeenCalledOnce();
});
