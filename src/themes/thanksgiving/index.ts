import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { leaves } from "./scene";

export const thanksgiving: Theme = {
  id: "thanksgiving",
  name: "Thanksgiving",
  greeting: "Happy Thanksgiving!",
  when: "4th Thu of Nov",
  accent: "#d97706",
  runsOn: schedule.thanksgiving,
  css: baseCss,
  start: startScene(leaves),
};
