import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { branch } from "./scene";

export const spring: Theme = {
  id: "spring",
  name: "Spring & Cherry Blossoms",
  greeting: "Happy Spring!",
  when: "Mar 20 – Apr 10",
  accent: "#f472b6",
  runsOn: schedule.spring,
  css: baseCss,
  start: startScene(branch),
};
