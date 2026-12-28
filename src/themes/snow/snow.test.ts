import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fakeCanvas } from "../shared/fake-canvas";
import { snow, startSnow } from ".";

let sign: HTMLElement;
const layer = () => document.querySelector(".confetti-snow")!;
const pile = () => layer().querySelector<HTMLElement>(".confetti-snow-pile")!;
const move = (pointerType: string, clientX: number, clientY: number) =>
  document.dispatchEvent(
    new PointerEvent("pointermove", { pointerType, clientX, clientY }),
  );

beforeEach(() => {
  fakeCanvas();
  sign = document.createElement("div");
  vi.useFakeTimers();
  // jsdom lays nothing out: every element gets this box, and the page is empty
  // wherever a character stands.
  Element.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
  document.elementFromPoint = () => document.body;
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it("falls, hidden from screen readers", () => {
  startSnow(sign);
  expect(layer().querySelectorAll("i").length).toBeGreaterThan(0);
  expect(layer().getAttribute("aria-hidden")).toBe("true");
});

it("piles up where flakes land", () => {
  startSnow(sign);
  const before = pile().style.clipPath;
  const land = (animationName: string) =>
    layer()
      .querySelector("i")!
      .dispatchEvent(
        Object.assign(new Event("animationiteration", { bubbles: true }), {
          animationName,
        }),
      );
  land("confetti-snow-sway");
  expect(pile().style.clipPath).toBe(before);
  land("confetti-snow-fall");
  expect(pile().style.clipPath).not.toBe(before);
});

it("is brushed aside by a mouse, but not by a finger", () => {
  startSnow(sign);
  // Of the 64 spots across.
  const bare = () => (pile().style.clipPath.match(/ 0 \*/g) ?? []).length;
  move("touch", 0, 19);
  move("mouse", 0, 0);
  expect(bare()).toBe(0);
  move("mouse", 0, 19);
  expect(bare()).toBe(1);
  // A quick mouse clears all it passed since its last move.
  move("mouse", 100, 19);
  expect(bare()).toBe(64);
});

it("stays as it is for visitors who ask for less motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  startSnow(sign);
  const before = pile().style.clipPath;
  move("mouse", 0, 19);
  expect(pile().style.clipPath).toBe(before);
});

it("has four characters that stay visible and settle onto brushed snow", () => {
  startSnow(sign);
  const characters = [...layer().querySelectorAll("b")];
  expect(characters).toHaveLength(4);
  const initialDepth = Number(characters[0]!.style.getPropertyValue("--depth"));
  expect(initialDepth).toBeGreaterThan(0);

  move("mouse", 0, 19);
  move("mouse", 100, 19);
  vi.advanceTimersByTime(100);
  expect(Number(characters[0]!.style.getPropertyValue("--depth"))).toBe(0);
  expect(layer().querySelectorAll(".down")).toHaveLength(0);
});

it("moves the sign with the snowman, until it stops", () => {
  const stop = startSnow(sign);
  const depth = () => sign.style.getPropertyValue("--depth");
  const snowman = layer().querySelector("b")!;
  expect(Number(depth())).toBeGreaterThan(0);
  expect(depth()).toBe(snowman.style.getPropertyValue("--depth"));
  move("mouse", 0, 19);
  move("mouse", 100, 19);
  vi.advanceTimersByTime(100);
  expect(depth()).toBe("0");
  sign.style.setProperty("--depth", "1");
  move("mouse", 0, 19);
  stop();
  vi.advanceTimersByTime(100);
  expect(depth()).toBe("1");
});

it("draws the sign, and takes it down again", async () => {
  sign.innerHTML = "<div>Happy holidays!</div>";
  const stop = startSnow(sign);
  // Not before its font is there.
  expect(sign.style.visibility).toBe("hidden");
  await vi.advanceTimersByTimeAsync(0);
  expect(sign.style.visibility).toBe("");
  expect(sign.classList.contains("is-drawn")).toBe(true);
  expect(sign.querySelector("canvas")!.ariaHidden).toBe("true");
  expect(sign.textContent).toBe("Happy holidays!");
  stop();
  expect(sign.classList.contains("is-drawn")).toBe(false);
  expect(sign.querySelector("canvas")).toBeNull();
});

it("leaves the sign alone when stopped before its font is there", async () => {
  startSnow(sign)();
  await vi.advanceTimersByTimeAsync(0);
  expect(sign.style.visibility).toBe("");
  expect(sign.classList.contains("is-drawn")).toBe(false);
});

// Each year from the Monday of Thanksgiving's week through January 10.
// November 1 is a Monday in 2027, a Wednesday in 2028, a Thursday in 2029
// and a Friday in 2030, so Thanksgiving is on the 25th, 23rd, 22nd and 28th.
it.each([
  [false, new Date(2027, 10, 21, 23, 59)],
  [true, new Date(2027, 10, 22)],
  [false, new Date(2028, 10, 19)],
  [true, new Date(2028, 10, 20)],
  [false, new Date(2029, 10, 18)],
  [true, new Date(2029, 10, 19)],
  [false, new Date(2030, 10, 24)],
  [true, new Date(2030, 10, 25)],
  [true, new Date(2030, 10, 30)],
  [true, new Date(2027, 11, 31, 23, 59)],
  [true, new Date(2028, 0, 1)],
  [true, new Date(2028, 0, 10, 23, 59)],
  [false, new Date(2028, 0, 11)],
  [false, new Date(2028, 6, 1)],
  [false, new Date(2027, 9, 31)],
])("runs (%s) on %s", (runs, day) => {
  expect(snow.runsOn(day)).toBe(runs);
});
