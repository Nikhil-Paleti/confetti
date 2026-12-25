import type { Theme } from ".";
import { christmas } from "./christmas";
import { diwali } from "./diwali";
import { halloween } from "./halloween";
import { holi } from "./holi";
import { independenceDayIn } from "./independence-day-in";
import { julyFourth } from "./july-fourth";
import { lunarNewYear } from "./lunar-new-year";
import { newYear } from "./new-year";
import { sankranti } from "./sankranti";
import { snow } from "./snow";
import { spring } from "./spring";
import { thanksgiving } from "./thanksgiving";
import { valentine } from "./valentine";

/**
 * Eager map of all themes used exclusively by the interactive showcase page
 * so switching festivals is instant with zero network latency.
 * `v1.ts` never imports this file and keeps lazy-loading per festival.
 */
export const allThemes: Readonly<Record<string, Theme>> = {
  "new-year": newYear,
  sankranti,
  "lunar-new-year": lunarNewYear,
  valentine,
  holi,
  spring,
  "july-fourth": julyFourth,
  "independence-day-in": independenceDayIn,
  halloween,
  diwali,
  thanksgiving,
  christmas,
  snow,
};
