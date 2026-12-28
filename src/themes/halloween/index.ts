import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { pumpkin } from "./scene";

export const halloween: Theme = {
  id: "halloween",
  name: "Halloween",
  greeting: "Happy Halloween!",
  when: "Oct 25 – Oct 31",
  accent: "#f97316",
  runsOn: schedule.halloween,
  css: baseCss,
  start: startScene(pumpkin, { grab: true }),
};
