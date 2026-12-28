import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { lanterns } from "./scene";

export const lunarNewYear: Theme = {
  id: "lunar-new-year",
  name: "Lunar New Year",
  greeting: "Happy Lunar New Year!",
  when: "Jan–Feb (Lunar)",
  accent: "#dc2626",
  runsOn: schedule.lunarNewYear,
  css: baseCss,
  start: startScene(lanterns),
};
