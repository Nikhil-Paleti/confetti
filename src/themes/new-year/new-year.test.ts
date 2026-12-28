import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { newYear } from ".";
import { mountTheme } from "..";

const sign = () => document.querySelector<HTMLElement>(".confetti-signpost")!;
const isDown = () => sign().classList.contains("down");
/** What the page shows behind the sign. */
let behind: Element;
let stop: (() => void) | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom lays nothing out: every element gets this box.
  Element.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
  document.elementsFromPoint = () => [sign(), behind];
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  behind = document.body;
});
afterEach(() => {
  stop?.();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("keeps the snow and its four animals, with the sign at the snowman's height", () => {
  stop = mountTheme(newYear);
  const animals = document.querySelectorAll<HTMLElement>(".confetti-snow b");
  expect(animals).toHaveLength(4);
  const depth = animals[0]!.style.getPropertyValue("--depth");
  expect(Number(depth)).toBeGreaterThan(0);
  expect(sign().style.getPropertyValue("--depth")).toBe(depth);
});

it("greets for six seconds, then stays only where the page has room", () => {
  behind = document.createElement("button");
  stop = mountTheme(newYear);
  vi.advanceTimersByTime(5900);
  expect(isDown()).toBe(false);
  vi.advanceTimersByTime(100);
  expect(isDown()).toBe(true);

  behind = document.body;
  dispatchEvent(new Event("scroll"));
  vi.advanceTimersByTime(100);
  expect(isDown()).toBe(false);
});

it.each([
  [new Date(2026, 11, 31), "2027"],
  [new Date(2027, 0, 1), "2027"],
])("says on %s which year starts", (today, year) => {
  vi.setSystemTime(today);
  stop = mountTheme(newYear);
  const greeting = sign().querySelector("button")!;
  expect(greeting.textContent).toBe("Happy New Year!");
  const line = document.getElementById(
    greeting.getAttribute("aria-describedby")!,
  );
  expect(line?.textContent).toBe(`January 1, the first day of ${year}.`);
});

it("ends the greeting when the visitor scrolls", () => {
  behind = document.createElement("button");
  stop = mountTheme(newYear);
  dispatchEvent(new Event("scroll"));
  vi.advanceTimersByTime(100);
  expect(isDown()).toBe(true);
});

it("shows its fireworks once, and none for visitors who ask for less motion", () => {
  const fireworks = () => document.querySelectorAll(".firework").length;
  stop = mountTheme(newYear);
  expect(fireworks()).toBe(0);
  vi.advanceTimersByTime(1500);
  expect(fireworks()).toBe(2);
  vi.advanceTimersByTime(8000);
  expect(fireworks()).toBe(0);
  vi.advanceTimersByTime(60_000);
  expect(fireworks()).toBe(0);
  stop();

  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  stop = mountTheme(newYear);
  vi.advanceTimersByTime(1500);
  expect(fireworks()).toBe(0);
});

it("hides and comes back with its button, and greets again", () => {
  behind = document.createElement("button");
  stop = mountTheme(newYear);
  vi.advanceTimersByTime(6000);
  sign().querySelector<HTMLElement>(".confetti-signpost-close")!.click();
  expect(document.querySelector(".confetti-snow")).toBeNull();
  expect(isDown()).toBe(false);
  // Nothing of it runs on while hidden.
  dispatchEvent(new Event("scroll"));
  vi.runAllTimers();
  expect(isDown()).toBe(false);

  sign().querySelector<HTMLElement>(".confetti-signpost-restore")!.click();
  expect(document.querySelectorAll(".confetti-snow b")).toHaveLength(4);
  vi.advanceTimersByTime(5900);
  expect(isDown()).toBe(false);
});
