import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountTheme, themes } from ".";
import { nextOccurrence } from "./shared/dates";
import { fakeCanvas, mouse } from "./shared/fake-canvas";

beforeEach(() => {
  vi.useFakeTimers();
  Element.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
  document.elementFromPoint = () => document.body;
  HTMLCanvasElement.prototype.getContext = () => null;
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  document.adoptedStyleSheets = [];
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
  document.adoptedStyleSheets = [];
});

const pick = (year: number, month: number, day: number) =>
  themes.find((t) => t.runsOn(new Date(year, month - 1, day)))?.id;

describe("celebration schedule and priority", () => {
  it.each([
    [2026, 12, 30, "snow"],
    [2026, 12, 31, "new-year"],
    [2027, 1, 1, "new-year"],
    [2027, 1, 2, "new-year"],
    [2027, 1, 3, "snow"],
    [2027, 1, 10, "snow"],
    [2027, 1, 11, undefined],
    [2027, 1, 13, undefined],
    [2027, 1, 14, "sankranti"],
    [2027, 1, 15, "sankranti"],
    [2027, 1, 16, undefined],
    [2026, 2, 16, "lunar-new-year"],
    [2026, 2, 17, "lunar-new-year"],
    [2026, 2, 19, "lunar-new-year"],
    [2026, 2, 20, undefined],
    [2027, 2, 6, "lunar-new-year"],
    [2029, 2, 13, "lunar-new-year"],
    [2029, 2, 14, "valentine"],
    [2029, 2, 15, "lunar-new-year"],
    [2026, 3, 2, undefined],
    [2026, 3, 3, "holi"],
    [2026, 3, 4, "holi"],
    [2026, 3, 5, undefined],
    [2027, 3, 19, undefined],
    [2027, 3, 20, "spring"],
    [2027, 3, 21, "holi"],
    [2027, 3, 22, "holi"],
    [2027, 3, 23, "spring"],
    [2027, 4, 10, "spring"],
    [2027, 4, 11, undefined],
    [2027, 6, 15, undefined],
    [2027, 7, 3, undefined],
    [2027, 7, 4, "july-fourth"],
    [2027, 7, 5, undefined],
    [2027, 10, 24, undefined],
    [2027, 10, 25, "halloween"],
    [2027, 10, 26, "halloween"],
    [2027, 10, 28, "diwali"],
    [2027, 10, 29, "diwali"],
    [2027, 10, 30, "diwali"],
    [2027, 10, 31, "halloween"],
    [2027, 11, 1, undefined],
    [2026, 11, 7, "diwali"],
    [2026, 11, 8, "diwali"],
    [2026, 11, 9, "diwali"],
    [2027, 11, 22, "snow"],
    [2027, 11, 24, "snow"],
    [2027, 11, 25, "thanksgiving"],
    [2027, 11, 26, "thanksgiving"],
    [2027, 11, 27, "snow"],
    [2027, 12, 23, "snow"],
    [2027, 12, 24, "christmas"],
    [2027, 12, 25, "christmas"],
    [2027, 12, 26, "snow"],
  ])("picks %s-%s-%s -> %s", (y, m, d, expected) => {
    expect(pick(y, m, d)).toBe(expected);
  });

  it("finds a next occurrence within a year for every theme", () => {
    const start = new Date(2027, 0, 1);
    for (const entry of themes) {
      expect(nextOccurrence(entry.runsOn, start)).toBeInstanceOf(Date);
    }
  });
});

it("keeps the snow for New Year, with the sign at the snowman's height", async () => {
  const newYear = await themes.find((t) => t.id === "new-year")!.load();
  const stop = mountTheme(newYear);
  expect(document.querySelectorAll(".confetti-canvas")).toHaveLength(1);
  const animals = document.querySelectorAll<HTMLElement>(".confetti-snow b");
  expect(animals).toHaveLength(4);
  const sign = document.querySelector<HTMLElement>(".confetti-signpost")!;
  const depth = animals[0]!.style.getPropertyValue("--depth");
  expect(Number(depth)).toBeGreaterThan(0);
  expect(sign.style.getPropertyValue("--depth")).toBe(depth);
  stop();
});

describe("every theme draws while the mouse is about", () => {
  for (const entry of themes) {
    it.each(["light", "dark"])(`draws ${entry.id}, %s`, async (color) => {
      fakeCanvas();
      document.documentElement.dataset.theme = color;
      const stop = mountTheme(await entry.load());
      await vi.advanceTimersByTimeAsync(500);
      for (let i = 0; i <= 20; i++) {
        mouse("pointermove", i * 50, 40 + i * 35);
        if (i % 5 === 1) mouse("pointerdown", i * 50, 40 + i * 35);
        if (i % 5 === 4) mouse("pointerup", i * 50, 40 + i * 35);
        await vi.advanceTimersByTimeAsync(200);
      }
      stop();
      expect(vi.getTimerCount()).toBe(0);
      expect(document.body.children).toHaveLength(0);
      delete document.documentElement.dataset.theme;
    });
  }
});

describe("every theme mounts cleanly and tears down with zero leaks", () => {
  for (const entry of themes) {
    it(`mounts and unmounts ${entry.id}`, async () => {
      const theme = await entry.load();
      expect(theme.id).toBe(entry.id);
      expect(theme.name).toBe(entry.name);
      expect(theme.greeting).toBe(entry.greeting);

      const stop = mountTheme(theme);
      expect(document.adoptedStyleSheets).toHaveLength(1);
      expect(document.body.children.length).toBeGreaterThan(0);

      const signpost = document.querySelector(".confetti-signpost");
      expect(signpost).not.toBeNull();
      expect(signpost?.getAttribute("aria-hidden")).toBeNull();
      expect(
        signpost?.querySelector(".confetti-signpost-text")?.textContent,
      ).toBe(theme.greeting);

      for (const child of document.body.children) {
        if (child === signpost) continue;
        expect(child.getAttribute("aria-hidden")).toBe("true");
      }

      const closeBtn = signpost!.querySelector<HTMLButtonElement>(
        ".confetti-signpost-close",
      )!;
      const restoreBtn = signpost!.querySelector<HTMLButtonElement>(
        ".confetti-signpost-restore",
      )!;
      expect(restoreBtn.hidden).toBe(true);

      // Hide via signpost close button: theme DOM tears down, restore tab appears.
      closeBtn.click();
      expect(signpost?.classList.contains("is-dismissed")).toBe(true);
      expect(restoreBtn.hidden).toBe(false);
      expect(document.body.children).toHaveLength(1);
      expect(document.body.firstElementChild).toBe(signpost);

      // Restore via floor tab: theme DOM remounts cleanly.
      restoreBtn.click();
      expect(signpost?.classList.contains("is-dismissed")).toBe(false);
      expect(restoreBtn.hidden).toBe(true);
      expect(document.body.children.length).toBeGreaterThan(1);

      stop();
      expect(document.body.children).toHaveLength(0);
      expect(document.adoptedStyleSheets).toHaveLength(0);
    });
  }
});
