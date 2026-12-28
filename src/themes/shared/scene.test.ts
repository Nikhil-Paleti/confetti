import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Stage } from "./draw";
import { fakeCanvas, mouse } from "./fake-canvas";
import { startScene, type Scene } from "./scene";

const media = new Set<string>();
let stage: Stage;
let scene: Scene;
let stop: (() => void) | undefined;
const sign = document.createElement("div");
const make = vi.fn((s: Stage) => {
  stage = s;
  return scene;
});
const start = async (options?: Parameters<typeof startScene>[1]) => {
  stop = startScene(make, options)(sign);
  await vi.advanceTimersByTimeAsync(0);
};
const resize = async (width: number, height: number) => {
  vi.stubGlobal("innerWidth", width);
  vi.stubGlobal("innerHeight", height);
  dispatchEvent(new Event("resize"));
  await vi.advanceTimersByTimeAsync(200);
};

beforeEach(() => {
  vi.useFakeTimers();
  fakeCanvas();
  media.clear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: media.has(query),
  }));
  vi.stubGlobal("innerWidth", 1000);
  vi.stubGlobal("innerHeight", 700);
  make.mockClear();
  scene = {
    close: { x: 900, y: 660 },
    step: vi.fn(),
    draw: vi.fn(),
    pose: vi.fn(),
    move: vi.fn(),
    down: vi.fn(),
    leave: vi.fn(),
    hand: (x) => x < 100,
  };
});
afterEach(() => {
  stop?.();
  stop = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it("runs at 60 steps a second and draws", async () => {
  await start();
  expect(stage).toMatchObject({ W: 1000, H: 700, dark: false, phone: false });
  await vi.advanceTimersByTimeAsync(1000);
  const steps = vi.mocked(scene.step).mock.calls.length;
  expect(steps).toBeGreaterThan(50);
  expect(steps).toBeLessThan(65);
  expect(scene.draw).toHaveBeenCalled();
  expect(scene.pose).not.toHaveBeenCalled();
});

it("puts the sign's button over the drawn one", async () => {
  await start();
  expect(sign.classList.contains("is-drawn")).toBe(true);
  expect(sign.style.getPropertyValue("--close-x")).toBe("900px");
  expect(sign.style.getPropertyValue("--close-y")).toBe("40px");
  stop!();
  expect(sign.classList.contains("is-drawn")).toBe(false);
});

it("leaves the plain sign up where nothing can be drawn", async () => {
  HTMLCanvasElement.prototype.getContext = () => null;
  await start();
  expect(make).not.toHaveBeenCalled();
  expect(sign.classList.contains("is-drawn")).toBe(false);
  expect(sign.style.visibility).toBe("");
});

it("stands still for reduced motion", async () => {
  media.add("(prefers-reduced-motion: reduce)");
  await start();
  await vi.advanceTimersByTimeAsync(1000);
  mouse("pointerdown", 50, 50);
  expect(scene.pose).toHaveBeenCalledTimes(1);
  expect(scene.draw).toHaveBeenCalledTimes(1);
  expect(scene.step).not.toHaveBeenCalled();
  expect(scene.down).not.toHaveBeenCalled();
});

it("takes presses on the page, but not on its links and buttons", async () => {
  document.body.innerHTML = "<p>Text</p><a href='#x'><b>Link</b></a>";
  await start();
  mouse("pointerdown", 50, 60, document.querySelector("b")!);
  expect(scene.down).not.toHaveBeenCalled();
  mouse("pointerdown", 50, 60, document.querySelector("p")!);
  expect(scene.down).toHaveBeenCalledWith(50, 60);
  const root = document.documentElement;
  expect(root.classList.contains("confetti-busy")).toBe(true);
  mouse("pointerup", 50, 60);
  expect(root.classList.contains("confetti-busy")).toBe(false);
});

it("shows a hand over what can be pressed", async () => {
  await start();
  mouse("pointermove", 50, 60);
  expect(document.documentElement.style.cursor).toBe("pointer");
  mouse("pointermove", 500, 60);
  expect(document.documentElement.style.cursor).toBe("");
  expect(scene.move).toHaveBeenLastCalledWith(500, 60, 50, 60);
});

it("can name the cursor, and hears when the button is lifted", async () => {
  scene.hand = () => "grab";
  scene.up = vi.fn();
  await start();
  mouse("pointermove", 50, 60);
  expect(document.documentElement.style.cursor).toBe("grab");
  mouse("pointerdown", 50, 60);
  expect(scene.up).not.toHaveBeenCalled();
  mouse("pointerup", 50, 60);
  expect(scene.up).toHaveBeenCalledTimes(1);
});

it("scrolls the page under a finger, but not from what it can drag", async () => {
  const touch = (clientX: number) => {
    const e = new Event("touchstart", { bubbles: true, cancelable: true });
    Object.assign(e, { touches: [{ clientX, clientY: 60 }] });
    document.body.dispatchEvent(e);
    return e.defaultPrevented;
  };
  scene.holds = (x) => x < 100;
  await start();
  expect(touch(50)).toBe(true);
  expect(touch(500)).toBe(false);
  stop!();
  expect(touch(50)).toBe(false);
});

it("is made again for a new size or for dark mode", async () => {
  await start();
  await resize(1000, 700);
  expect(make).toHaveBeenCalledTimes(1);
  await resize(500, 700);
  expect(stage.phone).toBe(true);
  document.documentElement.dataset.theme = "dark";
  await vi.advanceTimersByTimeAsync(200);
  expect(stage.dark).toBe(true);
  expect(make).toHaveBeenCalledTimes(3);
  delete document.documentElement.dataset.theme;
});

it("stays when a phone's address bar comes and goes", async () => {
  media.add("(pointer: coarse)");
  await start();
  await resize(1000, 760);
  expect(make).toHaveBeenCalledTimes(1);
  // It stands on the bottom of the window, now 60px lower.
  mouse("pointerdown", 50, 100, document.body, "touch");
  expect(scene.down).toHaveBeenCalledWith(50, 40);
  await resize(700, 1000);
  expect(make).toHaveBeenCalledTimes(2);
});

it("leaves nothing behind, even when stopped before it starts", async () => {
  stop = startScene(make)(sign);
  stop();
  await vi.advanceTimersByTimeAsync(500);
  expect(make).not.toHaveBeenCalled();
  expect(document.body.children).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});
