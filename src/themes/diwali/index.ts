import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { crackers } from "./scene";

export const diwali: Theme = {
  id: "diwali",
  name: "Diwali",
  greeting: "Happy Diwali!",
  when: "Oct–Nov (Lunar)",
  accent: "#f59e0b",
  runsOn: schedule.diwali,
  css: baseCss,
  start: startScene(crackers),
};
