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

it("ends the greeting when the visitor scrolls", () => {
  behind = document.createElement("button");
  stop = mountTheme(newYear);
  dispatchEvent(new Event("scroll"));
  vi.advanceTimersByTime(100);
  expect(isDown()).toBe(true);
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
