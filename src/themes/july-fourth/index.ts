import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startFireworks, type RGB } from "../shared/fireworks";

/** Patriotic red, cobalt, silver-slate, and warm gold tuned for light paper. */
const LIGHT_COLORS: readonly RGB[] = [
  [210, 32, 48], // crimson
  [29, 78, 216], // cobalt blue
  [100, 116, 139], // crisp silver-slate
  [217, 138, 12], // antique gold
  [225, 29, 72], // ruby red
  [37, 99, 235], // royal blue
];

/** Luminous fireworks palette calibrated for dark backgrounds. */
const DARK_COLORS: readonly RGB[] = [
  [255, 78, 92], // vivid crimson
  [96, 165, 250], // electric sky-blue
  [241, 245, 249], // bright starlight silver
  [255, 212, 92], // warm gold
  [251, 113, 133], // glowing coral-red
  [147, 197, 253], // ice blue
];

function start(): () => void {
  const { canvas, stop } = startFireworks({
    lightColors: LIGHT_COLORS,
    darkColors: DARK_COLORS,
    intervalMs: 2100,
    fireflies: true,
  });
  document.body.append(canvas);
  return stop;
}

export const julyFourth: Theme = {
  id: "july-fourth",
  name: "Fourth of July",
  greeting: "Happy 4th of July!",
  when: "Jul 4",
  accent: "#2563eb",
  runsOn: schedule.julyFourth,
  css: baseCss,
  start,
};
