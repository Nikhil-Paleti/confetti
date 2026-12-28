import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { surface, type Stage } from "../shared/draw";
import { fakeCanvas } from "../shared/fake-canvas";
import { crackers } from "./scene";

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
const context = () => document.createElement("canvas").getContext("2d")!;
const play = (scene: ReturnType<typeof crackers>, seconds: number) => {
  const [c, air] = [context(), context()];
  for (let i = 0; i < seconds * 60; i++) {
    scene.step(1 / 60, i / 60);
    if (i % 30 === 0) scene.draw(c, air, i / 60);
  }
};
/** Whether there is a string here to light. */
const ready = (scene: ReturnType<typeof crackers>) =>
  scene.hand!(W / 2, H - 15);

beforeEach(fakeCanvas);
afterEach(() => void vi.unstubAllGlobals());

it("goes off when it is pressed, and a new string comes", () => {
  const scene = crackers(stage);
  expect(ready(scene)).toBe(true);
  expect(scene.hand!(W / 2, H / 2)).toBe(false);
  scene.down!(W / 2, H / 2);
  expect(ready(scene)).toBe(true);
  scene.down!(W / 2, H - 15);
  expect(ready(scene)).toBe(false);
  play(scene, 25);
  expect(ready(scene)).toBe(true);
});

it("goes off by itself soon after the page opens, and then rests", () => {
  const scene = crackers(stage);
  play(scene, 4);
  expect(ready(scene)).toBe(true);
  play(scene, 1);
  expect(ready(scene)).toBe(false);
  play(scene, 25);
  expect(ready(scene)).toBe(true);
  play(scene, 30);
  expect(ready(scene)).toBe(true);
});
