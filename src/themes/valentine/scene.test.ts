import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { surface, type Stage } from "../shared/draw";
import { fakeCanvas } from "../shared/fake-canvas";
import { hearts } from "./scene";

const W = 1200;
const H = 700;
const stage: Stage = {
  W,
  H,
  dark: false,
  phone: false,
  dpr: 1,
  canvas: (w, h, scale = 1) =>
    surface(document.createElement("canvas"), w, h, scale)!,
};
const play = (scene: ReturnType<typeof hearts>, seconds: number) => {
  const c = document.createElement("canvas").getContext("2d")!;
  for (let i = 0; i < seconds * 60; i++) {
    scene.step(1 / 60, i / 60);
    if (i % 20 === 0) scene.draw(c, c, i / 60);
  }
};
/** A spot well inside the window with a heart on it. */
const find = (scene: ReturnType<typeof hearts>) => {
  for (let y = 200; y < 500; y += 10)
    for (let x = 60; x < W - 60; x += 10)
      if (scene.holds!(x, y)) return [x, y] as const;
  throw new Error("no heart");
};

beforeEach(fakeCanvas);
afterEach(() => void vi.unstubAllGlobals());

it("pops a heart that is clicked", () => {
  const scene = hearts(stage);
  const [x, y] = find(scene);
  expect(scene.hand!(x, y)).toBe("grab");
  scene.down!(x, y);
  expect(scene.hand!(x, y)).toBe("grabbing");
  scene.up!();
  expect(scene.holds!(x, y)).toBe(false);
  play(scene, 3);
});

it("carries a heart that is dragged, and doesn't pop it", () => {
  const scene = hearts(stage);
  const [x, y] = find(scene);
  scene.down!(x, y);
  for (let i = 1; i <= 30; i++) {
    const to = x + ((W / 2 - x) * i) / 30;
    scene.move!(to, y, x + ((W / 2 - x) * (i - 1)) / 30, y);
    play(scene, 1 / 60);
  }
  play(scene, 0.5);
  scene.up!();
  expect(scene.holds!(W / 2, y)).toBe(true);
});

it("never runs out of hearts", () => {
  const scene = hearts(stage);
  for (let i = 0; i < 40; i++) {
    scene.down!(...find(scene));
    scene.up!();
    play(scene, 1);
  }
  play(scene, 20);
  expect(find(scene)).toBeDefined();
});
