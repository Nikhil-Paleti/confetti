import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { kites } from "./scene";

export const sankranti: Theme = {
  id: "sankranti",
  name: "Makar Sankranti / Pongal",
  greeting: "Happy Sankranti!",
  when: "Jan 14 – Jan 15",
  accent: "#f97316",
  runsOn: schedule.sankranti,
  css: baseCss,
  start: startScene(kites),
};
