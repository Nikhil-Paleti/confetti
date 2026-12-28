import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { tree } from "./scene";

export const christmas: Theme = {
  id: "christmas",
  name: "Christmas",
  greeting: "Merry Christmas!",
  when: "Dec 24 – Dec 25",
  accent: "#dc2626",
  runsOn: schedule.christmas,
  css: baseCss,
  start: startScene(tree),
};
