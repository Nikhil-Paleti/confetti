import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { rockets } from "./scene";

export const julyFourth: Theme = {
  id: "july-fourth",
  name: "Fourth of July",
  greeting: "Happy 4th of July!",
  when: "Jul 4",
  accent: "#2563eb",
  runsOn: schedule.julyFourth,
  css: baseCss,
  start: startScene(rockets),
};
