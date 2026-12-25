import type { Theme } from ".";
import { holi } from "./holi";
import { independenceDayIn } from "./independence-day-in";
import { julyFourth } from "./july-fourth";
import { lunarNewYear } from "./lunar-new-year";
import { newYear } from "./new-year";
import { sankranti } from "./sankranti";
import { snow } from "./snow";
import { spring } from "./spring";
import { valentine } from "./valentine";

/**
 * Eager map used exclusively by the interactive showcase page so switching
 * celebrations is instant with zero network latency.
 * `v1.ts` never imports this file and keeps lazy-loading per festival.
 */
export const allThemes: Readonly<Record<string, Theme>> = {
  holi,
  "independence-day-in": independenceDayIn,
  "july-fourth": julyFourth,
  "lunar-new-year": lunarNewYear,
  "new-year": newYear,
  sankranti,
  snow,
  spring,
  valentine,
};
