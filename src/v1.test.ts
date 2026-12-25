import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { mountTheme, type Theme, type ThemeEntry, themes } from "./themes";

const fakeEntry = (id: string, day: number, css: string): ThemeEntry => {
  const loaded: Theme = {
    id,
    name: `Theme ${id}`,
    greeting: `Happy ${id}!`,
    when: `Jan ${day}`,
    accent: "#000000",
    runsOn: (today) => today.getDate() === day,
    css,
    start: vi.fn(() => () => {}),
  };
  return {
    id,
    name: loaded.name,
    greeting: loaded.greeting,
    when: loaded.when,
    accent: loaded.accent,
    calendarOrder: day,
    runsOn: loaded.runsOn,
    load: vi.fn(async () => loaded),
  };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  document.adoptedStyleSheets = [];
});

afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock("./themes");
  document.body.replaceChildren();
  document.adoptedStyleSheets = [];
});

it("starts the first theme of the day, with its styles, and no other", async () => {
  const list = [
    fakeEntry("one", 1, "a {}"),
    fakeEntry("two", 2, "b {}"),
    fakeEntry("two-b", 2, "i {}"),
  ];
  vi.doMock("./themes", () => ({ themes: list, mountTheme }));
  vi.setSystemTime(new Date(2027, 0, 2));
  const { startConfetti } = await import("./v1");
  await vi.waitFor(() => expect(list[1]!.load).toHaveBeenCalledTimes(1));
  expect(list[0]!.load).not.toHaveBeenCalled();
  expect(list[2]!.load).not.toHaveBeenCalled();
  expect(document.adoptedStyleSheets).toHaveLength(1);

  // Explicit call with ?confetti=off does nothing.
  expect(
    await startConfetti(new Date(2027, 0, 2), "?confetti=off"),
  ).toBeUndefined();
});

it("leaves the page alone on a day without a theme", async () => {
  const list = [fakeEntry("one", 1, "a {}")];
  vi.doMock("./themes", () => ({ themes: list, mountTheme }));
  vi.setSystemTime(new Date(2027, 0, 2));
  await import("./v1");
  await Promise.resolve();
  expect(list[0]!.load).not.toHaveBeenCalled();
  expect(document.adoptedStyleSheets).toHaveLength(0);
});

it("supports ?confetti=<id> preview override on any day", async () => {
  const list = [fakeEntry("diwali", 1, "a {}"), fakeEntry("holi", 2, "b {}")];
  vi.doMock("./themes", () => ({ themes: list, mountTheme }));
  vi.setSystemTime(new Date(2027, 5, 15));
  const { startConfetti } = await import("./v1");
  const stop = await startConfetti(new Date(2027, 5, 15), "?confetti=holi");
  expect(list[1]!.load).toHaveBeenCalledTimes(1);
  expect(document.adoptedStyleSheets).toHaveLength(1);
  stop?.();
  expect(document.adoptedStyleSheets).toHaveLength(0);
});

it("registers unique metadata for every celebration", () => {
  const ids = new Set<string>();
  for (const entry of themes) {
    expect(entry.id).not.toBe("");
    expect(ids.has(entry.id)).toBe(false);
    ids.add(entry.id);
    expect(entry.name).not.toBe("");
    expect(entry.greeting).not.toBe("");
    expect(entry.when).not.toBe("");
    expect(entry.accent).toMatch(/^#[0-9a-f]{6}$/i);
  }
});

it("remembers dismissed state in sessionStorage and ignores it on preview overrides", async () => {
  sessionStorage.clear();
  const entry = fakeEntry("holiday", 5, "h {}");
  vi.doMock("./themes", () => ({ themes: [entry], mountTheme }));
  const { startConfetti } = await import("./v1");

  const stop1 = await startConfetti(new Date(2027, 0, 5), "");
  document
    .querySelector<HTMLButtonElement>(".confetti-signpost-close")
    ?.click();
  expect(sessionStorage.getItem("confetti:dismissed")).toBe("holiday");
  stop1?.();

  // Reloading same day without override starts collapsed.
  const stop2 = await startConfetti(new Date(2027, 0, 5), "");
  expect(
    document
      .querySelector(".confetti-signpost")
      ?.classList.contains("is-dismissed"),
  ).toBe(true);
  document
    .querySelector<HTMLButtonElement>(".confetti-signpost-restore")
    ?.click();
  expect(sessionStorage.getItem("confetti:dismissed")).toBeNull();
  stop2?.();

  // Explicit ?confetti=<id> always starts open even if previously dismissed.
  sessionStorage.setItem("confetti:dismissed", "holiday");
  const stop3 = await startConfetti(new Date(2027, 0, 5), "?confetti=holiday");
  expect(
    document
      .querySelector(".confetti-signpost")
      ?.classList.contains("is-dismissed"),
  ).toBe(false);
  stop3?.();
  sessionStorage.clear();
});
