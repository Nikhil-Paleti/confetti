import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type Theme, themes } from "./themes";

const theme = (day: number, css: string): Theme => ({
  name: "A day",
  greeting: "Happy day!",
  runsOn: (today) => today.getDate() === day,
  css,
  start: vi.fn(),
});
const load = async (day: number) => {
  vi.setSystemTime(new Date(2027, 0, day));
  await import("./v1");
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  document.adoptedStyleSheets = [];
});
afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock("./themes");
});

it("starts the first theme of the day, with its styles, and no other", async () => {
  const list = [theme(1, "a {}"), theme(2, "b {}"), theme(2, "i {}")];
  vi.doMock("./themes", () => ({ themes: list }));
  await load(2);
  expect(list.map(({ start }) => vi.mocked(start).mock.calls.length)).toEqual([
    0, 1, 0,
  ]);
  expect(document.adoptedStyleSheets).toHaveLength(1);
});

it("leaves the page alone on a day without a theme", async () => {
  const list = [theme(1, "a {}")];
  vi.doMock("./themes", () => ({ themes: list }));
  await load(2);
  expect(list[0]!.start).not.toHaveBeenCalled();
  expect(document.adoptedStyleSheets).toHaveLength(0);
});

it("knows what each theme celebrates", () => {
  for (const { name, greeting } of themes) {
    expect(name).not.toBe("");
    expect(greeting).not.toBe("");
  }
});
