import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { powder } from "./scene";

export const holi: Theme = {
  id: "holi",
  name: "Holi",
  greeting: "Happy Holi!",
  when: "Feb–Mar (Lunar)",
  accent: "#ec4899",
  runsOn: schedule.holi,
  css: baseCss,
  start: startScene(powder),
};
