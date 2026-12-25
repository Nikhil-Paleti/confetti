import type { Theme } from ".";
import { newYear } from "./new-year";
import { sankranti } from "./sankranti";
import { snow } from "./snow";

/**
 * Eager map used exclusively by the interactive showcase page so switching
 * celebrations is instant with zero network latency.
 * `v1.ts` never imports this file and keeps lazy-loading per festival.
 */
export const allThemes: Readonly<Record<string, Theme>> = {
  "new-year": newYear,
  sankranti,
  snow,
};
