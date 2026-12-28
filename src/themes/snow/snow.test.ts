import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { snow, startSnow } from ".";

const layer = () => document.querySelector(".confetti-snow")!;
const pile = () => layer().querySelector("div")!;
const move = (pointerType: string, clientX: number, clientY: number) =>
  document.dispatchEvent(
    new PointerEvent("pointermove", { pointerType, clientX, clientY }),
  );

beforeEach(() => {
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
  startSnow();
  expect(layer().querySelectorAll("i").length).toBeGreaterThan(0);
  expect(layer().getAttribute("aria-hidden")).toBe("true");
});

it("piles up where flakes land", () => {
  startSnow();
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
  startSnow();
  // Of the 64 spots across. The polygon starts with a corner at 100% too.
  const bare = () => pile().style.clipPath.match(/ 100%,/g)!.length - 1;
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
  startSnow();
  const before = pile().style.clipPath;
  move("mouse", 0, 19);
  expect(pile().style.clipPath).toBe(before);
});

it("has four characters that stay visible and settle onto brushed snow", () => {
  startSnow();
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

it("tells a theme built on it when its characters move", () => {
  const onSettle = vi.fn();
  const stop = startSnow(onSettle);
  expect(onSettle).toHaveBeenCalledTimes(1);
  expect(onSettle).toHaveBeenLastCalledWith(layer());
  move("mouse", 0, 19);
  vi.advanceTimersByTime(100);
  expect(onSettle).toHaveBeenCalledTimes(2);
  move("mouse", 0, 19);
  stop();
  vi.advanceTimersByTime(100);
  expect(onSettle).toHaveBeenCalledTimes(2);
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
