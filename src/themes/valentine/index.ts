import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { startScene } from "../shared/scene";
import { letter } from "./scene";
// Dancing Script, cut down to the letters it needs, under the other name that
// its license asks for.
import script from "./script.woff2?inline";

let loaded: Promise<unknown> | undefined;
// From memory, so that a site that only allows its own fonts shows it too.
const loadScript = async () => {
  const bytes = atob(script.slice(script.indexOf(",") + 1));
  const face = new FontFace(
    "Festival Script",
    Uint8Array.from(bytes, (byte) => byte.charCodeAt(0)),
    { weight: "600" },
  );
  document.fonts.add(await face.load());
};

export const valentine: Theme = {
  id: "valentine",
  name: "Valentine's Day",
  greeting: "Happy Valentine's Day!",
  when: "Feb 14",
  accent: "#f43f5e",
  runsOn: schedule.valentine,
  css: baseCss,
  start: startScene(letter, { fonts: () => (loaded ??= loadScript()) }),
};
