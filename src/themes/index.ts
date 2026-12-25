import { snow } from "./snow";

export interface Theme {
  /** What is being celebrated. */
  name: string;
  /** What to wish people for it. */
  greeting: string;
  /** Whether it runs on this day, by the visitor's clock. */
  runsOn(day: Date): boolean;
  /** Its styles. */
  css: string;
  /** Puts it on the page. */
  start(): void;
}

/**
 * Every theme. One runs at a time: the first here that runs today, so a short
 * one goes above a long one it falls in. A theme taken out of the list is off
 * everywhere.
 */
export const themes: Theme[] = [snow];
