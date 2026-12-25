import type { Theme } from ".";
import { christmas } from "./christmas";
import { diwali } from "./diwali";
import { halloween } from "./halloween";
import { holi } from "./holi";
import { julyFourth } from "./july-fourth";
import { lunarNewYear } from "./lunar-new-year";
import { newYear } from "./new-year";
import { sankranti } from "./sankranti";
import { snow } from "./snow";
import { spring } from "./spring";
import { thanksgiving } from "./thanksgiving";
import { valentine } from "./valentine";

/**
 * Eager map used exclusively by the interactive showcase page so switching
 * celebrations is instant with zero network latency.
 * `v1.ts` never imports this file and keeps lazy-loading per festival.
 */
export const allThemes: Readonly<Record<string, Theme>> = {
  christmas,
  diwali,
  halloween,
  holi,
  "july-fourth": julyFourth,
  "lunar-new-year": lunarNewYear,
  "new-year": newYear,
  sankranti,
  snow,
  spring,
  thanksgiving,
  valentine,
};
