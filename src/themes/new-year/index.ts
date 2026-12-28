// Fireworks over the snow and its four animals. The snowman holds the greeting.
import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startFireworks, type RGB } from "../shared/fireworks";
import { startSnow } from "../snow";
import snowCss from "../snow/snow.css?raw";
import css from "./new-year.css?raw";

// Jewel-toned pigments that stay vivid and crisp on bright paper backgrounds.
const LIGHT_COLORS: readonly RGB[] = [
  [217, 119, 6], // burnished gold
  [225, 29, 72], // crimson rose
  [37, 99, 235], // royal cobalt
  [124, 58, 237], // deep violet
  [234, 88, 12], // warm copper
];

// Luminous champagne & sparkler hues that glow vibrantly against dark backgrounds.
const DARK_COLORS: readonly RGB[] = [
  [254, 230, 96], // champagne gold
  [255, 168, 76], // warm amber
  [255, 128, 184], // luminous rose
  [96, 210, 255], // electric sky
  [255, 242, 198], // pearl starlight
];

function start(sign: HTMLElement): () => void {
  const fw = startFireworks({
    lightColors: LIGHT_COLORS,
    darkColors: DARK_COLORS,
    intervalMs: 2600,
  });
  document.body.append(fw.canvas);
  const stopSnow = startSnow((layer) => {
    // The sign goes up and down with the snowman, the first of the four.
    const depth = layer.querySelector("b")!.style.getPropertyValue("--depth");
    sign.style.setProperty("--depth", depth);
    sign.style.setProperty("--pace", layer.style.getPropertyValue("--pace"));
  });
  return () => {
    fw.stop();
    stopSnow();
  };
}

export const newYear: Theme = {
  id: "new-year",
  name: "New Year",
  greeting: "Happy New Year!",
  when: "Dec 31 – Jan 2",
  accent: "#eab308",
  runsOn: schedule.newYear,
  css: `${baseCss}\n${snowCss}\n${css}`,
  start,
};
