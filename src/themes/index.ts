import { schedule } from "./schedule";

export interface Theme {
  /** URL-safe slug (e.g. "diwali", "snow"), used by ?confetti=<id>. */
  id: string;
  /** What is being celebrated. */
  name: string;
  /** What to wish people for it. */
  greeting: string;
  /** Short date summary shown in the showcase calendar. */
  when: string;
  /** Accent color hex used by the showcase. */
  accent: string;
  /** Whether it runs on this day, by the visitor's clock. */
  runsOn(day: Date): boolean;
  /** Its styles. */
  css: string;
  /** Puts it on the page; returns a cleanup function that removes it. */
  start(): (() => void) | void;
}

export interface ThemeEntry {
  id: string;
  name: string;
  greeting: string;
  when: string;
  accent: string;
  /** Calendar sort order (1 = Jan .. 12 = Dec) for the showcase view. */
  calendarOrder: number;
  runsOn(day: Date): boolean;
  load(): Promise<Theme>;
}

/**
 * Every theme in priority order. One runs at a time: the first here that runs
 * today, so shorter festivals go above longer seasons they fall in.
 * Taking a theme out of this list turns it off everywhere.
 */
export const themes: ThemeEntry[] = [
  {
    id: "valentine",
    name: "Valentine's Day",
    greeting: "Happy Valentine's Day!",
    when: "Feb 14",
    accent: "#f43f5e",
    calendarOrder: 4,
    runsOn: schedule.valentine,
    load: () => import("./valentine").then((m) => m.valentine),
  },
  {
    id: "july-fourth",
    name: "Fourth of July",
    greeting: "Happy 4th of July!",
    when: "Jul 4",
    accent: "#2563eb",
    calendarOrder: 7,
    runsOn: schedule.julyFourth,
    load: () => import("./july-fourth").then((m) => m.julyFourth),
  },
  {
    id: "independence-day-in",
    name: "Indian Independence Day",
    greeting: "Happy Independence Day!",
    when: "Aug 15",
    accent: "#ff9933",
    calendarOrder: 8,
    runsOn: schedule.independenceDayIn,
    load: () =>
      import("./independence-day-in").then((m) => m.independenceDayIn),
  },
  {
    id: "christmas",
    name: "Christmas",
    greeting: "Merry Christmas!",
    when: "Dec 24 – Dec 25",
    accent: "#dc2626",
    calendarOrder: 12,
    runsOn: schedule.christmas,
    load: () => import("./christmas").then((m) => m.christmas),
  },
  {
    id: "sankranti",
    name: "Makar Sankranti / Pongal",
    greeting: "Happy Sankranti!",
    when: "Jan 14 – Jan 15",
    accent: "#f97316",
    calendarOrder: 2,
    runsOn: schedule.sankranti,
    load: () => import("./sankranti").then((m) => m.sankranti),
  },
  {
    id: "holi",
    name: "Holi",
    greeting: "Happy Holi!",
    when: "Feb–Mar (Lunar)",
    accent: "#ec4899",
    calendarOrder: 5,
    runsOn: schedule.holi,
    load: () => import("./holi").then((m) => m.holi),
  },
  {
    id: "thanksgiving",
    name: "Thanksgiving",
    greeting: "Happy Thanksgiving!",
    when: "4th Thu of Nov",
    accent: "#d97706",
    calendarOrder: 11,
    runsOn: schedule.thanksgiving,
    load: () => import("./thanksgiving").then((m) => m.thanksgiving),
  },
  {
    id: "new-year",
    name: "New Year",
    greeting: "Happy New Year!",
    when: "Dec 31 – Jan 2",
    accent: "#eab308",
    calendarOrder: 1,
    runsOn: schedule.newYear,
    load: () => import("./new-year").then((m) => m.newYear),
  },
  {
    id: "diwali",
    name: "Diwali",
    greeting: "Happy Diwali!",
    when: "Oct–Nov (Lunar)",
    accent: "#f59e0b",
    calendarOrder: 10,
    runsOn: schedule.diwali,
    load: () => import("./diwali").then((m) => m.diwali),
  },
  {
    id: "lunar-new-year",
    name: "Lunar New Year",
    greeting: "Happy Lunar New Year!",
    when: "Jan–Feb (Lunar)",
    accent: "#dc2626",
    calendarOrder: 3,
    runsOn: schedule.lunarNewYear,
    load: () => import("./lunar-new-year").then((m) => m.lunarNewYear),
  },
  {
    id: "halloween",
    name: "Halloween",
    greeting: "Happy Halloween!",
    when: "Oct 25 – Oct 31",
    accent: "#f97316",
    calendarOrder: 9,
    runsOn: schedule.halloween,
    load: () => import("./halloween").then((m) => m.halloween),
  },
  {
    id: "spring",
    name: "Spring & Cherry Blossoms",
    greeting: "Happy Spring!",
    when: "Mar 20 – Apr 10",
    accent: "#f472b6",
    calendarOrder: 6,
    runsOn: schedule.spring,
    load: () => import("./spring").then((m) => m.spring),
  },
  {
    id: "snow",
    name: "Snow season",
    greeting: "Happy holidays!",
    when: "Nov – Jan 10",
    accent: "#38bdf8",
    calendarOrder: 13,
    runsOn: schedule.snow,
    load: () => import("./snow").then((m) => m.snow),
  },
];

export { mountTheme } from "./shared/mount";
