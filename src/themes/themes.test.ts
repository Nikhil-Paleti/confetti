import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountTheme, themes } from ".";
import { nextOccurrence } from "./shared/dates";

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

describe("festival calendar and priority rules", () => {
  it.each([
    // New Year overrides Snow season
    [2026, 12, 31, "new-year"],
    [2027, 1, 1, "new-year"],
    [2027, 1, 2, "new-year"],
    // Snow resumes Jan 3–10
    [2027, 1, 3, "snow"],
    [2027, 1, 10, "snow"],
    [2027, 1, 11, undefined],
    // Sankranti / Pongal
    [2027, 1, 14, "sankranti"],
    [2027, 1, 15, "sankranti"],
    // Lunar New Year (2026: Feb 17, 2027: Feb 6, 2029: Feb 13)
    [2026, 2, 16, "lunar-new-year"],
    [2026, 2, 17, "lunar-new-year"],
    [2026, 2, 19, "lunar-new-year"],
    [2027, 2, 6, "lunar-new-year"],
    // Valentine's Day (1-day) overrides Lunar New Year (4-day) on Feb 14, 2029
    [2029, 2, 13, "lunar-new-year"],
    [2029, 2, 14, "valentine"],
    [2029, 2, 15, "lunar-new-year"],
    // Holi (2026: Mar 3–4, 2027: Mar 21–22 overrides Spring)
    [2026, 3, 3, "holi"],
    [2026, 3, 4, "holi"],
    [2027, 3, 20, "spring"],
    [2027, 3, 21, "holi"],
    [2027, 3, 22, "holi"],
    [2027, 3, 23, "spring"],
    [2027, 4, 10, "spring"],
    [2027, 4, 11, undefined],
    // Summer independence days
    [2027, 7, 4, "july-fourth"],
    [2027, 8, 15, "independence-day-in"],
    // Halloween & Diwali (2027: Diwali Oct 28–30 overrides Halloween Oct 25–31)
    [2027, 10, 26, "halloween"],
    [2027, 10, 28, "diwali"],
    [2027, 10, 29, "diwali"],
    [2027, 10, 30, "diwali"],
    [2027, 10, 31, "halloween"],
    [2026, 11, 8, "diwali"],
    // Thanksgiving (4th Thursday of Nov + Friday) overrides Snow season
    [2027, 11, 24, "snow"],
    [2027, 11, 25, "thanksgiving"],
    [2027, 11, 26, "thanksgiving"],
    [2027, 11, 27, "snow"],
    // Christmas overrides Snow season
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

describe("every theme mounts, displays its greeting sign, and cleans up cleanly", () => {
  for (const entry of themes) {
    it(`mounts and unmounts ${entry.id}`, async () => {
      const theme = await entry.load();
      expect(theme.id).toBe(entry.id);
      expect(theme.name).toBe(entry.name);
      expect(theme.greeting).toBe(entry.greeting);

      const stop = mountTheme(theme);
      expect(document.adoptedStyleSheets).toHaveLength(1);
      expect(document.body.children.length).toBeGreaterThan(0);

      for (const child of document.body.children) {
        expect(child.getAttribute("aria-hidden")).toBe("true");
      }

      const characters = document.querySelectorAll("b");
      expect(characters).toHaveLength(4);

      const sign = document.querySelector(".confetti-sign");
      expect(sign).not.toBeNull();
      expect(sign?.textContent).toBe(theme.greeting);

      stop();
      expect(document.body.children).toHaveLength(0);
      expect(document.adoptedStyleSheets).toHaveLength(0);
    });
  }

  it("accumulates and brushes aside the bottom drift on drift-based themes", async () => {
    const holiEntry = themes.find((t) => t.id === "holi")!;
    const theme = await holiEntry.load();
    const stop = mountTheme(theme);

    const drift = document.querySelector<HTMLElement>(".confetti-drift")!;
    expect(drift).not.toBeNull();
    const bare = () => (drift.style.clipPath.match(/ 100%,/g)?.length ?? 1) - 1;
    expect(bare()).toBe(0);

    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        clientX: 0,
        clientY: 19,
      }),
    );
    expect(bare()).toBeGreaterThan(0);

    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        clientX: 100,
        clientY: 19,
      }),
    );
    expect(bare()).toBe(64);
    stop();
  });
});
