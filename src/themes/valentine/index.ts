import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { hearts } from "./scene";

export const valentine: Theme = {
  id: "valentine",
  name: "Valentine's Day",
  greeting: "Happy Valentine's Day!",
  when: "Feb 14",
  accent: "#f43f5e",
  runsOn: schedule.valentine,
  css: baseCss,
  start: startScene(hearts),
};
